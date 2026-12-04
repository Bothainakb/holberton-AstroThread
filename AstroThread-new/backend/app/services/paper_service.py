import re

from app.services.home_service import PAPER_COLUMNS, row_to_paper

RELATED_LIMIT = 3
RELATED_CANDIDATES = 40

OBSERVATIONAL_WORDS = re.compile(
    r"\b(observ\w*|measur\w*|detect\w*|survey\w*|telescope\w*|spectroscop\w*|"
    r"photometr\w*|imag(?:e|es|ing)|discover\w*|catalog\w*|monitor\w*|"
    r"evidence|data)\b",
    re.IGNORECASE,
)


def paper_type(paper):
    text = f"{paper.get('title') or ''} {paper.get('abstract') or ''}"
    return "observational" if OBSERVATIONAL_WORDS.search(text) else "theoretical"


def author_names(paper):
    if paper.get("author_list"):
        return paper["author_list"]
    short = (paper.get("authors") or "").removesuffix(" et al.")
    return [name.strip() for name in short.split(",") if name.strip()]


def to_summary(paper, fallback_topic=None):
    return {
        "id": str(paper["id"]),
        "title": paper["title"],
        "authors": author_names(paper),
        "year": paper.get("year") or 0,
        "venue": paper.get("venue") or "",
        "topic": paper.get("topic") or fallback_topic or "Other",
        "paperType": paper_type(paper),
        "keywords": paper.get("keywords") or [],
        "abstract": paper.get("abstract") or "",
        "url": paper.get("url"),
        "citedByCount": paper.get("cited_by_count"),
        "pdfUrl": paper.get("pdf_url"),
        "isOpenAccess": bool(paper.get("is_open_access")),
    }
    


def get_paper(cur, paper_id):
    cur.execute(
        f"""
        SELECT {PAPER_COLUMNS},
               p.method, p.main_finding, p.why_it_matters,
               (SELECT t.title
                FROM thread_papers tp
                JOIN research_threads t ON t.id = tp.thread_id
                WHERE tp.paper_id = p.id
                ORDER BY t.search_count DESC
                LIMIT 1) AS search_topic
        FROM research_papers p
        WHERE p.id = %s;
        """,
        (paper_id,),
    )
    row = cur.fetchone()
    if row is None:
        return None
    paper = row_to_paper(row)
    paper.update({
         "method": row[13],
        "main_finding": row[14],
        "why_it_matters": row[15],
        "search_topic": row[16],
    })
    return paper


def find_by_title(cur, title, year=None):
    if year:
        cur.execute(
            """
            SELECT id FROM research_papers
            WHERE LOWER(title) = LOWER(%s) AND publication_year BETWEEN %s AND %s
            ORDER BY cited_by_count DESC NULLS LAST
            LIMIT 1;
            """,
            (title, year - 1, year + 1),
        )
    else:
        cur.execute(
            """
            SELECT id FROM research_papers
            WHERE LOWER(title) = LOWER(%s)
            ORDER BY cited_by_count DESC NULLS LAST
            LIMIT 1;
            """,
            (title,),
        )
    row = cur.fetchone()
    return row[0] if row else None


def to_details(paper):
    return {
        **to_summary(paper, paper.get("search_topic")),
        "method": paper.get("method"),
        "mainFinding": paper.get("main_finding"),
        "whyItMatters": paper.get("why_it_matters"),
    }


def save_details(cur, paper_id, details):
    cur.execute(
        """
        UPDATE research_papers
        SET method = %s, main_finding = %s, why_it_matters = %s,
            details_generated_at = NOW()
        WHERE id = %s AND method IS NULL;
        """,
        (details["method"], details["main_finding"], details["why_it_matters"], paper_id),
    )


def get_related(cur, paper):
    cur.execute(
        f"""
        SELECT DISTINCT {PAPER_COLUMNS}
        FROM thread_papers mine
        JOIN thread_papers other ON other.thread_id = mine.thread_id
        JOIN research_papers p ON p.id = other.paper_id
        WHERE mine.paper_id = %s AND p.id <> %s
        LIMIT %s;
        """,
        (paper["id"], paper["id"], RELATED_CANDIDATES),
    )
    candidates = [row_to_paper(row) for row in cur.fetchall()]

    keywords = {keyword.lower() for keyword in paper.get("keywords") or []}

    def score(other):
        shared = sum(1 for keyword in other["keywords"] if keyword.lower() in keywords)
        same_topic = 3 if other["topic"] and other["topic"] == paper.get("topic") else 0
        return (shared * 2 + same_topic, other["year"] or 0)

    candidates.sort(key=score, reverse=True)
    topic = paper.get("search_topic")
    return [to_summary(other, topic) for other in candidates[:RELATED_LIMIT]]
