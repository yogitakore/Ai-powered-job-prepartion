from urllib.parse import quote

TOPIC_LINKS = [
    {
        "keywords": [
            "array", "string", "hashing", "two pointer",
            "sliding window", "linked list", "stack", "queue",
        ],
        "links": [
            {"label": "NeetCode Roadmap Guide", "url": "https://neetcode.io/roadmap"},
            {"label": "LeetCode Top Practice", "url": "https://leetcode.com/problemset/"},
        ],
    },
    {
        "keywords": [
            "tree", "graph", "bfs", "dfs", "dynamic programming", "dp",
            "recursion", "backtracking", "heap", "trie", "binary search",
            "dsa", "algorithm",
        ],
        "links": [
            {"label": "NeetCode Pattern Walkthrough", "url": "https://neetcode.io/practice"},
            {
                "label": "GeeksforGeeks DSA Guide",
                "url": "https://www.geeksforgeeks.org/dsa-tutorial-learn-data-structures-and-algorithms/",
            },
        ],
    },
    {
        "keywords": [
            "system design", "scalability", "cache", "caching",
            "load balancer", "database sharding", "kafka", "microservices",
            "distributed", "rate limiter", "architecture",
        ],
        "links": [
            {
                "label": "System Design Primer",
                "url": "https://github.com/donnemartin/system-design-primer",
            },
            {"label": "ByteByteGo System Design", "url": "https://bytebytego.com/guides/"},
        ],
    },
    {
        "keywords": [
            "sql", "postgres", "mysql", "query", "join",
            "index", "database", "analytics",
        ],
        "links": [
            {"label": "SQLBolt Interactive Walkthrough", "url": "https://sqlbolt.com/"},
            {
                "label": "PostgreSQL Tutorial",
                "url": "https://www.postgresql.org/docs/current/tutorial.html",
            },
        ],
    },
    {
        "keywords": [
            "python", "pandas", "numpy", "machine learning", "ml",
            "scikit", "deep learning", "statistics", "probability", "data",
        ],
        "links": [
            {
                "label": "Scikit-Learn User Guide",
                "url": "https://scikit-learn.org/stable/user_guide.html",
            },
            {"label": "Kaggle Learn Courses", "url": "https://www.kaggle.com/learn"},
        ],
    },
    {
        "keywords": [
            "react", "javascript", "typescript", "css", "html", "frontend",
            "dom", "next.js", "node", "express", "api", "rest", "backend",
        ],
        "links": [
            {"label": "MDN Web Docs", "url": "https://developer.mozilla.org/en-US/docs/Web"},
            {"label": "Roadmap.sh Developer Guide", "url": "https://roadmap.sh/"},
        ],
    },
    {
        "keywords": [
            "behavioral", "star", "leadership", "hr",
            "communication", "culture", "resume", "mock",
        ],
        "links": [
            {
                "label": "Tech Interview Handbook (STAR)",
                "url": "https://www.techinterviewhandbook.org/behavioral-interview/",
            },
            {
                "label": "Amazon LP & STAR Guide",
                "url": "https://www.techinterviewhandbook.org/behavioral-interview-questions/",
            },
        ],
    },
]


def resolve_chapter_links(
    title: str = "", category: str = "", detail: str = "", role: str = ""
) -> list[dict[str, str]]:
    haystack = f"{title} {category} {detail} {role}".lower()
    matched: list[dict[str, str]] = []
    seen_urls: set[str] = set()

    for entry in TOPIC_LINKS:
        if any(kw in haystack for kw in entry["keywords"]):
            for link in entry["links"]:
                if link["url"] not in seen_urls:
                    seen_urls.add(link["url"])
                    matched.append(link)
        if len(matched) >= 2:
            break

    if not matched:
        matched.extend(
            [
                {"label": "Tech Interview Handbook", "url": "https://www.techinterviewhandbook.org/"},
                {"label": "Roadmap.sh Study Path", "url": "https://roadmap.sh/"},
            ]
        )

    search_query = quote(f"{title} {role} tutorial".strip())
    matched.append(
        {
            "label": "Chapter Walkthrough Search",
            "url": f"https://www.google.com/search?q={search_query}",
        }
    )
    return matched[:3]
