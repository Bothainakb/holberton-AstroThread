import unittest
from unittest import mock

from werkzeug.security import check_password_hash, generate_password_hash

from app.services import otp_service

RIGHT_HASH = generate_password_hash("123456")


def fake_cursor(row):
    """A fake database cursor whose fetchone() returns `row`."""
    cur = mock.MagicMock()
    cur.fetchone.return_value = row
    return cur


class GenerateCodeTests(unittest.TestCase):
    def test_code_is_always_six_digits(self):
        for _ in range(100):
            code = otp_service.generate_code()
            self.assertEqual(len(code), 6)
            self.assertTrue(code.isdigit())

    def test_codes_are_random(self):
        codes = {otp_service.generate_code() for _ in range(50)}
        self.assertGreater(len(codes), 1)

    def test_small_numbers_keep_their_leading_zeros(self):
        with mock.patch.object(otp_service.secrets, "randbelow", return_value=42):
            self.assertEqual(otp_service.generate_code(), "000042")


class CreateOtpTests(unittest.TestCase):
    def test_old_codes_are_cancelled_and_only_the_hash_is_stored(self):
        cur = mock.MagicMock()

        code = otp_service.create_otp(cur, 5)

        cancel, insert = cur.execute.call_args_list
        self.assertIn("UPDATE otp_codes SET used_at", cancel.args[0])
        self.assertEqual(cancel.args[1], (5,))

        user_id, stored_hash, minutes = insert.args[1]
        self.assertEqual(user_id, 5)
        self.assertNotEqual(stored_hash, code)                 # the plain code is never saved
        self.assertTrue(check_password_hash(stored_hash, code))
        self.assertEqual(minutes, otp_service.EXPIRY_MINUTES)


class VerifyOtpTests(unittest.TestCase):
    def test_right_code_is_ok_and_marked_as_used(self):
        cur = fake_cursor((1, RIGHT_HASH, 0))

        self.assertEqual(otp_service.verify_otp(cur, 5, "123456"), "ok")

        sql, params = cur.execute.call_args.args
        self.assertIn("SET used_at", sql)
        self.assertEqual(params, (1,))

    def test_wrong_code_is_invalid_and_counts_an_attempt(self):
        cur = fake_cursor((1, RIGHT_HASH, 0))

        self.assertEqual(otp_service.verify_otp(cur, 5, "000000"), "invalid")

        sql, params = cur.execute.call_args.args
        self.assertIn("attempts = attempts + 1", sql)
        self.assertEqual(params, (1,))

    def test_no_valid_code_means_expired(self):
        cur = fake_cursor(None)
        self.assertEqual(otp_service.verify_otp(cur, 5, "123456"), "expired")

    def test_after_five_wrong_attempts_even_the_right_code_fails(self):
        cur = fake_cursor((1, RIGHT_HASH, otp_service.MAX_ATTEMPTS))
        self.assertEqual(otp_service.verify_otp(cur, 5, "123456"), "too_many_attempts")


class SecondsUntilResendTests(unittest.TestCase):
    def test_zero_when_there_is_nothing_to_wait_for(self):
        for row in (None, (None,), (0,), (-4,)):
            with self.subTest(row=row):
                self.assertEqual(otp_service.seconds_until_resend(fake_cursor(row), 5), 0)

    def test_returns_the_seconds_left(self):
        self.assertEqual(otp_service.seconds_until_resend(fake_cursor((20,)), 5), 20)


if __name__ == "__main__":
    unittest.main()