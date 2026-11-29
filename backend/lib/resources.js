const TOPIC_LINKS = [
  {
    keywords: ["array", "string", "hashing", "two pointer", "sliding window", "linked list", "stack", "queue"],
    links: [
      { label: "NeetCode Roadmap Guide", url: "https://neetcode.io/roadmap" },
      { label: "LeetCode Top Practice", url: "https://leetcode.com/problemset/" },
    ],
  },
  {
    keywords: ["tree", "graph", "bfs", "dfs", "dynamic programming", "dp", "recursion", "backtracking", "heap", "trie", "binary search", "dsa", "algorithm"],
    links: [
      { label: "NeetCode Pattern Walkthrough", url: "https://neetcode.io/practice" },
      { label: "GeeksforGeeks DSA Guide", url: "https://www.geeksforgeeks.org/dsa-tutorial-learn-data-structures-and-algorithms/" },
    ],
  },
  {
    keywords: ["system design", "scalability", "cache", "caching", "load balancer", "database sharding", "kafka", "microservices", "distributed", "rate limiter", "architecture"],
    links: [
      { label: "System Design Primer", url: "https://github.com/donnemartin/system-design-primer" },
      { label: "ByteByteGo System Design", url: "https://bytebytego.com/guides/" },
    ],
  },
  {
    keywords: ["sql", "postgres", "mysql", "query", "join", "index", "database", "analytics"],
    links: [
      { label: "SQLBolt Interactive Walkthrough", url: "https://sqlbolt.com/" },
      { label: "PostgreSQL Tutorial", url: "https://www.postgresql.org/docs/current/tutorial.html" },
    ],
  },
  {
    keywords: ["python", "pandas", "numpy", "machine learning", "ml", "scikit", "deep learning", "statistics", "probability", "data"],
    links: [
      { label: "Scikit-Learn User Guide", url: "https://scikit-learn.org/stable/user_guide.html" },
      { label: "Kaggle Learn Courses", url: "https://www.kaggle.com/learn" },
    ],
  },
  {
    keywords: ["react", "javascript", "typescript", "css", "html", "frontend", "dom", "next.js", "node", "express", "api", "rest", "backend"],
    links: [
      { label: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs/Web" },
      { label: "Roadmap.sh Developer Guide", url: "https://roadmap.sh/" },
    ],
  },
  {
    keywords: ["behavioral", "star", "leadership", "hr", "communication", "culture", "resume", "mock"],
    links: [
      { label: "Tech Interview Handbook (STAR)", url: "https://www.techinterviewhandbook.org/behavioral-interview/" },
      { label: "Amazon LP & STAR Guide", url: "https://www.techinterviewhandbook.org/behavioral-interview-questions/" },
    ],
  },
];

export function resolveChapterLinks(title = "", category = "", detail = "", role = "") {
  const haystack = `${title} ${category} ${detail} ${role}`.toLowerCase();
  const matched = [];
  const seenUrls = new Set();

  for (const entry of TOPIC_LINKS) {
    if (entry.keywords.some((kw) => haystack.includes(kw))) {
      for (const link of entry.links) {
        if (!seenUrls.has(link.url)) {
          seenUrls.add(link.url);
          matched.push(link);
        }
      }
    }
    if (matched.length >= 2) break;
  }

  if (matched.length === 0) {
    matched.push(
      { label: "Tech Interview Handbook", url: "https://www.techinterviewhandbook.org/" },
      { label: "Roadmap.sh Study Path", url: "https://roadmap.sh/" }
    );
  }

  const searchQuery = encodeURIComponent(`${title} ${role} tutorial`.trim());
  matched.push({
    label: "Chapter Walkthrough Search",
    url: `https://www.google.com/search?q=${searchQuery}`,
  });

  return matched.slice(0, 3);
}
