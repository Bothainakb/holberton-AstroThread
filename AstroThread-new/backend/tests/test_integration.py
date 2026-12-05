"""
Integration tests: the real Flask routes talk to a real PostgreSQL test database.
Nothing is faked except sending the email (the code is captured instead).

They are skipped unless TEST_DATABASE_URL is set, for example:
    $env:TEST_DATABASE_URL = "postgresql://postgres:YOUR_PASSWORD@localhost:5432/astrothread_test"
"""
import io
import os
import unittest
from contextlib import redirect_stdout
from unittest import mock

import manage
from app import create_app  # importing app also loads .env, so DATABASE_URL is known below
from app.db import get_connection
from app.routes import auth

TEST_DATABASE_URL = os.getenv("TEST_DATABASE_URL", "")
EMAIL = "sara@example.com"


@unittest.skipUnless(TEST_DATABASE_URL, "Set TEST_DATABASE_URL to run the integration tests")
class IntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # Safety check: these tests empty the tables, so never run them on the real database
        database_name = TEST_DATABASE_URL.split("?")[0].rsplit("/", 1)[-1]
        if TEST_DATABASE_URL == os.getenv("DATABASE_URL") or "test" not in database_name:
            raise RuntimeError("TEST_DATABASE_URL must be a separate database with 'test' in its name.")

        # From here on, get_connection() opens the test database
        cls.env = mock.patch.dict(os.environ, {"DATABASE_URL": TEST_DATABASE_URL})
        cls.env.start()

        # Build the tables with the project's own migration files (same as: python manage.py migrate)
        with redirect_stdout(io.StringIO()):
            manage.migrate()

    @classmethod
    def tearDownClass(cls):
        cls.env.stop()

    def setUp(self):
        # Start every test with empty tables
        self.run_sql("TRUNCATE users, research_threads, research_papers RESTART IDENTITY CASCADE")

        app = create_app()
        app.secret_key = "test-secret"
        app.logger.disabled = True
        self.client = app.test_client()

        # Instead of emailing the code, keep it in a list so the test can read it
        self.outbox = []
        patcher = mock.patch.object(
            auth, "send_otp_email", side_effect=lambda email, code: self.outbox.append(code)
        )
        patcher.start()
        self.addCleanup(patcher.stop)

    # Helpers

    def run_sql(self, sql, params=()):
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(sql, params)

    def query(self, sql, params=()):
        with get_connection() as conn:
            with conn.cursor() as cur:
                cur.execute(sql, params)
                return cur.fetchone()

    def sign_up(self, email=EMAIL, name="Sara Alharbi"):
        response = self.client.post("/api/auth/signup", json={"fullName": name, "email": email})
        self.assertEqual(response.status_code, 201)
        return self.outbox[-1]  # the code that would have been emailed

    def verify(self, code, email=EMAIL):
        return self.client.post("/api/auth/verify", json={"email": email, "code": code})

    def sign_up_and_sign_in(self, email=EMAIL, name="Sara Alharbi"):
        self.assertEqual(self.verify(self.sign_up(email, name), email).status_code, 200)

    def allow_new_code(self):
        # Pretend the last code was sent a minute ago, so the 30-second wait is over
        self.run_sql("UPDATE otp_codes SET created_at = created_at - INTERVAL '1 minute'")

    def wrong_code(self, code):
        return "111111" if code != "111111" else "222222"

    # Sign up and sign in

    def test_sign_up_saves_the_user_and_only_a_hash_of_the_code(self):
        code = self.sign_up()

        user = self.query(
            "SELECT full_name, account_type, status, email_verified_at FROM users WHERE email = %s",
            (EMAIL,),
        )
        self.assertEqual(user, ("Sara Alharbi", "user", "active", None))  # not verified yet

        stored = self.query("SELECT code_hash FROM otp_codes")[0]
        self.assertNotEqual(stored, code)  # the plain code is never in the database

    def test_right_code_verifies_the_email_and_signs_in(self):
        self.sign_up_and_sign_in()

        self.assertIsNotNone(self.query("SELECT email_verified_at FROM users")[0])

        me = self.client.get("/api/auth/me")
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.get_json()["email"], EMAIL)

    def test_a_code_works_only_once(self):
        code = self.sign_up()

        self.assertEqual(self.verify(code).status_code, 200)
        self.client.post("/api/auth/logout")
        second = self.verify(code)

        self.assertEqual(second.status_code, 400)
        self.assertIn("expired", second.get_json()["error"])

    def test_five_wrong_codes_lock_the_code(self):
        code = self.sign_up()

        for _ in range(5):
            self.assertEqual(self.verify(self.wrong_code(code)).status_code, 400)

        self.assertEqual(self.query("SELECT attempts FROM otp_codes")[0], 5)
        self.assertEqual(self.verify(code).status_code, 429)  # even the right code is refused now

    def test_new_code_needs_a_30_second_wait(self):
        self.sign_up_and_sign_in()

        self.assertEqual(self.client.post("/api/auth/login", json={"email": EMAIL}).status_code, 429)

        self.allow_new_code()
        self.assertEqual(self.client.post("/api/auth/login", json={"email": EMAIL}).status_code, 200)
        self.assertEqual(len(self.outbox), 2)

    def test_a_new_code_cancels_the_old_one(self):
        old_code = self.sign_up()
        self.allow_new_code()
        new_code = self.sign_up()

        if old_code != new_code:
            self.assertEqual(self.verify(old_code).status_code, 400)
        self.assertEqual(self.verify(new_code).status_code, 200)

    def test_login_needs_a_verified_account(self):
        self.sign_up()  # the code is never entered

        response = self.client.post("/api/auth/login", json={"email": EMAIL})

        self.assertEqual(response.status_code, 404)

    def test_suspended_user_is_signed_out_and_gets_no_code(self):
        self.sign_up_and_sign_in()

        self.run_sql("UPDATE users SET status = 'suspended' WHERE email = %s", (EMAIL,))

        self.assertEqual(self.client.get("/api/auth/me").status_code, 401)
        self.allow_new_code()
        self.assertEqual(self.client.post("/api/auth/login", json={"email": EMAIL}).status_code, 403)

    # Recent searches

    def search(self, query):
        return self.client.post("/api/recent-searches", json={"query": query})

    def test_recent_searches_keep_only_the_newest_five(self):
        self.sign_up_and_sign_in()

        for query in ("moon", "mars", "black holes", "dark matter", "exoplanets", "quasars"):
            self.assertEqual(self.search(query).status_code, 200)

        searches = self.client.get("/api/recent-searches").get_json()["searches"]
        self.assertEqual(searches, ["quasars", "exoplanets", "dark matter", "black holes", "mars"])

    def test_repeating_a_search_moves_it_to_the_top_without_a_duplicate(self):
        self.sign_up_and_sign_in()

        for query in ("Moon", "Mars", "moon"):
            self.search(query)

        searches = self.client.get("/api/recent-searches").get_json()["searches"]
        self.assertEqual(searches, ["moon", "Mars"])

    def test_users_only_see_their_own_searches(self):
        self.sign_up_and_sign_in()
        self.search("moon")
        self.client.post("/api/auth/logout")

        self.sign_up_and_sign_in("ali@example.com", "Ali Ahmed")

        self.assertEqual(self.client.get("/api/recent-searches").get_json()["searches"], [])

    # Deleting an account

    def test_deleting_the_account_removes_all_its_data(self):
        self.sign_up_and_sign_in()
        self.search("moon")

        self.assertEqual(self.client.delete("/api/auth/me").status_code, 204)

        for table in ("users", "otp_codes", "recent_searches"):
            with self.subTest(table=table):
                self.assertEqual(self.query(f"SELECT COUNT(*) FROM {table}")[0], 0)


if __name__ == "__main__":
    unittest.main()