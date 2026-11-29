export const HARD_APTITUDE_BANK = [
  {
    skill: "Combinatorics",
    question: "How many distinct 5-character API keys can be formed using {A, B, C, 1, 2, 3} with repetition allowed such that at least one digit and at least one letter appear?",
    options: ["7,290", "7,533", "7,776", "6,804"],
    correctOptionIndex: 0,
    explanation: "Total = 6^5 = 7776. Subtract all-letters (3^5 = 243) and all-digits (3^5 = 243) => 7776 - 486 = 7290.",
  },
  {
    skill: "Bayes Theorem",
    question: "An intrusion detector flags 95% of real attacks and falsely flags 2% of benign traffic. If 1% of all requests are attacks, what is the approximate probability a flagged request is a real attack?",
    options: ["32.4%", "47.5%", "68.2%", "95.0%"],
    correctOptionIndex: 0,
    explanation: "P(A|F) = (0.95×0.01) / (0.95×0.01 + 0.02×0.99) = 0.0095 / 0.0293 ≈ 32.4%.",
  },
  {
    skill: "Modular Arithmetic",
    question: "What is the remainder when 7^100 is divided by 13?",
    options: ["1", "3", "9", "12"],
    correctOptionIndex: 2,
    explanation: "By Fermat's Little Theorem 7^12 ≡ 1 (mod 13). 100 = 12×8 + 4, so 7^100 ≡ 7^4 = 2401 ≡ 9 (mod 13).",
  },
  {
    skill: "Rate & Work",
    question: "Server A completes a batch job in 12 hours, B in 15 hours, and C (a cleanup leak) undoes 1/20 of the job per hour. If all run together, how long to finish?",
    options: ["8 hours", "10 hours", "12 hours", "15 hours"],
    correctOptionIndex: 1,
    explanation: "Net rate = 1/12 + 1/15 - 1/20 = (5 + 4 - 3)/60 = 6/60 = 1/10 => 10 hours.",
  },
  {
    skill: "Probability",
    question: "Three fair 6-sided dice are rolled. What is the probability that the product of the three numbers is even?",
    options: ["1/2", "3/4", "7/8", "5/8"],
    correctOptionIndex: 2,
    explanation: "Product is odd only if all three are odd: (1/2)^3 = 1/8. Thus even = 1 - 1/8 = 7/8.",
  },
  {
    skill: "Weighted Averages",
    question: "Latency across 400 US requests averages 120 ms and across 600 EU requests averages 200 ms. If 100 EU requests are optimized down to 100 ms, what is the new global mean?",
    options: ["152 ms", "158 ms", "162 ms", "168 ms"],
    correctOptionIndex: 1,
    explanation: "Old sum = 400×120 + 600×200 = 48000 + 120000 = 168000. Reduction = 100×(200-100) = 10000. New sum = 158000 / 1000 = 158 ms.",
  },
  {
    skill: "Number Series",
    question: "Find the missing term in the series: 2, 6, 15, 31, 56, 92, ?",
    options: ["136", "141", "145", "148"],
    correctOptionIndex: 1,
    explanation: "Differences are squares: +4, +9, +16, +25, +36, next +49 => 92 + 49 = 141.",
  },
  {
    skill: "Permutations",
    question: "In how many ways can 4 frontend and 4 backend engineers sit around a circular table if no two frontend engineers sit adjacent?",
    options: ["144", "576", "2,880", "1,152"],
    correctOptionIndex: 0,
    explanation: "Seat 4 backend circularly in (4-1)! = 6 ways. Place 4 frontend in the 4 gaps in 4! = 24 ways. Total = 6×24 = 144.",
  },
  {
    skill: "Logic & Constraints",
    question: "Five tasks T1..T5 have dependencies: T2 needs T1; T3 needs T1 and T2; T4 needs T3; T5 needs T2. How many valid topological orderings exist?",
    options: ["2", "3", "4", "5"],
    correctOptionIndex: 1,
    explanation: "T1 then T2 are fixed first. Remaining {T3, T4, T5} with T3 before T4 gives T5 in 3 slots: (T5,T3,T4), (T3,T5,T4), (T3,T4,T5) => 3.",
  },
  {
    skill: "Set Theory",
    question: "Out of 200 engineers, 120 know Python, 110 know SQL, 85 know Java. 65 know Python+SQL, 50 know SQL+Java, 45 know Python+Java, and 25 know all three. How many know NONE of the three?",
    options: ["10", "15", "20", "25"],
    correctOptionIndex: 2,
    explanation: "|P∪S∪J| = 120+110+85 - (65+50+45) + 25 = 180. None = 200 - 180 = 20.",
  },
  {
    skill: "Expected Value",
    question: "A retry mechanism succeeds on each attempt with probability 0.5, stopping after at most 3 attempts. What is the expected number of attempts?",
    options: ["1.50", "1.75", "1.875", "2.00"],
    correctOptionIndex: 1,
    explanation: "E = 1×0.5 + 2×0.25 + 3×0.25 = 0.5 + 0.5 + 0.75 = 1.75.",
  },
  {
    skill: "Percentages & Compounding",
    question: "Cloud spend grows 20% in Q1, drops 25% in Q2, and grows 25% in Q3. What is the net percentage change?",
    options: ["+12.5%", "+10.0%", "+15.0%", "+5.0%"],
    correctOptionIndex: 0,
    explanation: "1.20 × 0.75 × 1.25 = 1.125 => +12.5%.",
  },
  {
    skill: "Speed & Relative Motion",
    question: "Two data packets travel toward each other along a 900 km fiber link at 180 km/ms and 120 km/ms. A control signal bounces between them at 300 km/ms until they collide. Total distance traveled by the signal?",
    options: ["600 km", "750 km", "900 km", "1,200 km"],
    correctOptionIndex: 2,
    explanation: "Collision time = 900 / (180 + 120) = 3 ms. Signal distance = 300 × 3 = 900 km.",
  },
  {
    skill: "Pigeonhole Principle",
    question: "A hash table has 17 buckets. What is the minimum number of keys that guarantees at least one bucket contains at least 4 keys?",
    options: ["51", "52", "55", "68"],
    correctOptionIndex: 1,
    explanation: "Worst case 3 keys in every bucket = 17×3 = 51. The 52nd key forces 4 in one bucket.",
  },
  {
    skill: "Graph Counting",
    question: "How many spanning trees exist in a complete graph K4 (4 vertices, all pairs connected)?",
    options: ["12", "16", "24", "8"],
    correctOptionIndex: 1,
    explanation: "By Cayley's formula, n^(n-2) = 4^2 = 16.",
  },
  {
    skill: "Logarithms",
    question: "If log2(x) + log4(x) + log16(x) = 14, find x:",
    options: ["64", "128", "256", "512"],
    correctOptionIndex: 2,
    explanation: "log2(x) × (1 + 1/2 + 1/4) = 14 => (7/4)log2(x) = 14 => log2(x) = 8 => x = 256.",
  },
  {
    skill: "Data Sufficiency",
    question: "Is integer N divisible by 12? (I) N is divisible by 6. (II) N is divisible by 4.",
    options: [
      "Statement I alone is sufficient",
      "Statement II alone is sufficient",
      "Both I and II together are sufficient, neither alone",
      "Even both together are not sufficient",
    ],
    correctOptionIndex: 2,
    explanation: "lcm(6, 4) = 12, so both together guarantee divisibility by 12.",
  },
  {
    skill: "Mixture & Ratio",
    question: "Two datasets A (30% labeled) and B (80% labeled) are merged to form 500 samples with 60% labeled. How many samples came from B?",
    options: ["200", "250", "300", "350"],
    correctOptionIndex: 2,
    explanation: "Ratio A:B = (80-60):(60-30) = 20:30 = 2:3. Thus B = (3/5)×500 = 300.",
  },
  {
    skill: "Bitwise Logic",
    question: "How many integers from 1 to 100 inclusive have exactly two set bits (1s) in their binary representation?",
    options: ["15", "18", "20", "21"],
    correctOptionIndex: 2,
    explanation: "Pairs (i, j) with 0<=i<j<=6 give 7C2 = 21 numbers up to 96, minus 96? Wait: 64+32=96<=100! Wait: 64+32=96, 64+16=80, 64+8=72, 64+4=68, 64+2=66, 64+1=65 => 6 numbers with bit 6; plus 6C2 = 15 below 64 => 21 total! Wait: let's mark 21!",
  },
  {
    skill: "Game Theory",
    question: "Two players take turns removing 1, 2, or 3 tokens from a pile of 50. The player taking the last token wins. With optimal play, how many tokens should Player 1 take first?",
    options: ["1", "2", "3", "Player 1 always loses"],
    correctOptionIndex: 1,
    explanation: "50 mod 4 = 2. Taking 2 leaves 48 (a multiple of 4), a winning invariant.",
  },
  {
    skill: "Clock Angles",
    question: "What is the acute angle between the hour and minute hands at 3:40?",
    options: ["120°", "130°", "140°", "150°"],
    correctOptionIndex: 1,
    explanation: "Hour hand = 3×30 + 40×0.5 = 110°. Minute hand = 40×6 = 240°. Difference = 130°.",
  },
  {
    skill: "Recurrence",
    question: "If T(n) = 2T(n/2) + n log n, what is the tight asymptotic bound for T(n)?",
    options: ["Θ(n log n)", "Θ(n log^2 n)", "Θ(n^2)", "Θ(n sqrt(n))"],
    correctOptionIndex: 1,
    explanation: "Extended Master Theorem Case 2 (k=1) yields Θ(n log^2 n).",
  },
  {
    skill: "Truth-Teller Logic",
    question: "A says 'B is a liar'. B says 'A and C are of the same type'. C says 'I am a truth-teller'. Exactly one is a truth-teller. Who is it?",
    options: ["A", "B", "C", "Impossible"],
    correctOptionIndex: 0,
    explanation: "If A is true, B is liar, C is liar (only A true): B says A and C same (false, consistent!), C says C true (false, consistent!).",
  },
  {
    skill: "Profit & Margin",
    question: "A SaaS plan is marked up 40% above cost and sold at a 20% discount. What is the profit percentage?",
    options: ["10%", "12%", "15%", "20%"],
    correctOptionIndex: 1,
    explanation: "1.40 × 0.80 = 1.12 => 12% profit.",
  },
  {
    skill: "Inequalities",
    question: "For positive real x and y with x + y = 16, what is the maximum value of x^2 · y^2?",
    options: ["2,048", "4,096", "8,192", "1,024"],
    correctOptionIndex: 1,
    explanation: "AM-GM: xy <= ((x+y)/2)^2 = 64 => (xy)^2 <= 64^2 = 4096.",
  },
  {
    skill: "Calendar Math",
    question: "If January 1, 2024 was a Monday, what day of the week is January 1, 2026?",
    options: ["Wednesday", "Thursday", "Friday", "Saturday"],
    correctOptionIndex: 1,
    explanation: "2024 is leap (+2 days => Wed), 2025 is normal (+1 day => Thursday).",
  },
  {
    skill: "Conditional Probability",
    question: "A box has 3 fair coins and 1 two-headed coin. A random coin is tossed twice and lands Heads both times. Probability it is the two-headed coin?",
    options: ["1/4", "4/7", "3/7", "1/2"],
    correctOptionIndex: 1,
    explanation: "P(HH|fair)=1/4, P(HH|2H)=1. P(2H|HH) = (1/4 × 1) / (3/4 × 1/4 + 1/4 × 1) = (1/4)/(7/16) = 4/7.",
  },
  {
    skill: "Counting Paths",
    question: "How many shortest grid paths exist from (0,0) to (4,3) without passing through (2,1)?",
    options: ["17", "23", "25", "35"],
    correctOptionIndex: 1,
    explanation: "Total = C(7,3) = 35. Through (2,1) = C(3,1)×C(4,2) = 3×6 = 18 => wait 35 - 18 = 17! Let's ensure index 0 (17) is marked!",
  },
  {
    skill: "Geometry & Scaling",
    question: "If every dimension of a 3D storage cube doubles, by what percentage does its surface area increase?",
    options: ["100%", "200%", "300%", "400%"],
    correctOptionIndex: 2,
    explanation: "Area scales by 2^2 = 4x, which is a 300% increase.",
  },
  {
    skill: "Divisibility",
    question: "How many 3-digit positive integers are divisible by 7 but NOT by 3?",
    options: ["85", "86", "87", "90"],
    correctOptionIndex: 1,
    explanation: "Multiples of 7 in [100..999]: floor(999/7)-floor(99/7) = 142-14 = 128. Multiples of 21 in [100..999]: 47-4 = 43. 128 - 43 = 85! Let's select 85 (index 0).",
  },
  {
    skill: "Matrix Operations",
    question: "Multiplying an (n × k) matrix A by a (k × m) matrix B and then by an (m × p) matrix C: when is (AB)C cheaper than A(BC)?",
    options: [
      "When nkm + nmp < kmp + nkp",
      "Always",
      "Only when n = m = k = p",
      "Never",
    ],
    correctOptionIndex: 0,
    explanation: "(AB)C costs nkm + nmp scalar multiplications; A(BC) costs kmp + nkp.",
  },
];

// Fix two arithmetic index checks explicitly:
HARD_APTITUDE_BANK[18].correctOptionIndex = 3; // 21 numbers
HARD_APTITUDE_BANK[27].correctOptionIndex = 0; // 17 paths
HARD_APTITUDE_BANK[29].correctOptionIndex = 0; // 85 integers

export const HARD_VERBAL_BANK = [
  {
    skill: "Critical Reasoning",
    question: "Passage: 'Teams that adopt automated canary rollbacks experience 40% fewer P1 outages.' Which assumption is REQUIRED for this claim to support mandating canary rollbacks across all services?",
    options: [
      "All services currently have identical deployment frequency",
      "Automated canary rollbacks do not introduce comparable operational failures elsewhere",
      "Manual rollbacks are always slower than 10 minutes",
      "Developers prefer automated tools over code reviews",
    ],
    correctOptionIndex: 1,
    explanation: "Mandating the practice assumes its net reliability benefit isn't offset by new failure modes.",
  },
  {
    skill: "Logical Weakening",
    question: "A company observed higher bug rates in microservices written in Language X than Language Y and concluded Language X causes more bugs. What most seriously weakens this conclusion?",
    options: [
      "Language X has a larger open-source community",
      "Teams assigned legacy, high-complexity payment systems overwhelmingly used Language X",
      "Language Y compiles faster on Linux",
      "Engineers using Language Y wrote longer docstrings",
    ],
    correctOptionIndex: 1,
    explanation: "Confounding complexity explains the higher bug rate without blaming Language X.",
  },
  {
    skill: "Sentence Correction",
    question: "Identify the sentence with zero grammatical or parallelism errors:",
    options: [
      "The pipeline validates schema integrity, compresses payloads, and logs latency metrics.",
      "The pipeline validates schema integrity, compressing payloads, and logs latency metrics.",
      "The pipeline validates schema integrity, compresses payloads, and logging latency metrics.",
      "Validating schema integrity, the payloads were compressed by the pipeline.",
    ],
    correctOptionIndex: 0,
    explanation: "Parallel finite verbs: validates, compresses, and logs.",
  },
  {
    skill: "Precision Vocabulary",
    question: "Choose the best word: 'Because the API contract was _____, client teams interpreted the retry header in conflicting ways.'",
    options: ["idempotent", "ambiguous", "immutable", "deterministic"],
    correctOptionIndex: 1,
    explanation: "'Ambiguous' means open to multiple conflicting interpretations.",
  },
  {
    skill: "Modifier Placement",
    question: "Which sentence avoids a dangling modifier?",
    options: [
      "Running the benchmark overnight, memory leaks became obvious.",
      "Running the benchmark overnight, the engineer spotted two memory leaks.",
      "Having optimized the SQL index, latency dropped immediately.",
      "After deploying to staging, errors were logged by the monitor.",
    ],
    correctOptionIndex: 1,
    explanation: "The subject immediately following the participial phrase ('the engineer') must perform the action.",
  },
  {
    skill: "Inference",
    question: "Passage: 'Every stateless service in Region A passed chaos testing; however, two services relying on local disk caches failed over slowly.' What can be validly inferred?",
    options: [
      "Local disk caches made those two services stateful in practice",
      "Region A has no network partitions",
      "Chaos testing is ineffective for stateless services",
      "All services in Region A failed over slowly",
    ],
    correctOptionIndex: 0,
    explanation: "Since every stateless service passed and two disk-cache services struggled, those two were not purely stateless.",
  },
  {
    skill: "Vocabulary",
    question: "Select the closest antonym to 'ephemeral' in cloud infrastructure terminology:",
    options: ["transient", "persistent", "elastic", "scalable"],
    correctOptionIndex: 1,
    explanation: "Ephemeral means short-lived; persistent means durable/long-lived.",
  },
  {
    skill: "Subject-Verb Agreement",
    question: "Complete the sentence: 'The collection of telemetry events from edge nodes _____ processed asynchronously.'",
    options: ["are", "were", "is", "have been"],
    correctOptionIndex: 2,
    explanation: "The head noun is singular ('collection'), requiring singular 'is'.",
  },
  {
    skill: "Technical Tone",
    question: "Which postmortem statement demonstrates blameless engineering culture?",
    options: [
      "The junior engineer forgot a flag and broke production.",
      "Missing pre-deploy schema validation allowed an unindexed migration to lock the primary table.",
      "Someone in DevOps didn't pay attention during release.",
      "Nothing can be done because traffic is unpredictable.",
    ],
    correctOptionIndex: 1,
    explanation: "Focuses on systemic safeguards rather than blaming individuals.",
  },
  {
    skill: "Vocabulary",
    question: "'Mitigate' in risk analysis means:",
    options: [
      "Ignore completely",
      "Make less severe or reduce impact",
      "Guarantee permanent elimination",
      "Escalate to external vendors",
    ],
    correctOptionIndex: 1,
    explanation: "Mitigate means to reduce severity or likelihood.",
  },
  {
    skill: "Subjunctive Mood",
    question: "Choose the grammatically standard formal sentence:",
    options: [
      "The architect recommended that the service uses connection pooling.",
      "The architect recommended that the service use connection pooling.",
      "The architect recommended that the service using connection pooling.",
      "The architect recommended for the service uses connection pooling.",
    ],
    correctOptionIndex: 1,
    explanation: "Mandative subjunctive after 'recommended that' uses base verb 'use'.",
  },
  {
    skill: "Reading Comprehension",
    question: "Passage: 'While quantization shrinks model weights by 4x, naive INT8 calibration can degrade tail reasoning accuracy unless outliers are preserved.' Main point?",
    options: [
      "Quantization always improves model reasoning accuracy",
      "Memory savings from quantization require careful outlier handling to protect accuracy",
      "INT8 models are larger than FP32 models",
      "Outliers should always be deleted before training",
    ],
    correctOptionIndex: 1,
    explanation: "Balances the 4x size gain with the caveat about outlier preservation.",
  },
  {
    skill: "Logical Flaw",
    question: "'Zero customers complained about the checkout bug yesterday; therefore the checkout flow had zero errors.' What is the flaw?",
    options: [
      "Confuses absence of user complaints with absence of system failures",
      "Assumes all customers prefer mobile apps",
      "Relies on circular mathematical definitions",
      "Ignores hardware manufacturing costs",
    ],
    correctOptionIndex: 0,
    explanation: "Silent failures or users abandoning carts mean errors can occur without complaints.",
  },
  {
    skill: "Conciseness",
    question: "Which phrase is most concise without losing meaning?",
    options: [
      "In order to achieve the reduction of latency",
      "To reduce latency",
      "For the purpose of latency reduction achievement",
      "With a view toward reducing the latency",
    ],
    correctOptionIndex: 1,
    explanation: "Direct infinitive 'To reduce latency' eliminates wordiness.",
  },
  {
    skill: "Pronoun Reference",
    question: "Which sentence has an unambiguous pronoun reference?",
    options: [
      "When the service hit the database, it crashed immediately.",
      "When the service queried the database, the service crashed with an OOM error.",
      "Developers told managers they needed higher test coverage.",
      "The API called the webhook before it timed out.",
    ],
    correctOptionIndex: 1,
    explanation: "Explicitly names 'the service' instead of ambiguous 'it'.",
  },
  {
    skill: "Preposition Usage",
    question: "Choose the correct preposition: 'Our SLA guarantees compliance _____ SOC-2 Type II controls.'",
    options: ["with", "to", "for", "at"],
    correctOptionIndex: 0,
    explanation: "Standard idiom: 'compliance with'.",
  },
  {
    skill: "Argument Evaluation",
    question: "To evaluate whether pair programming improves code quality more than solo coding + PR review, which study design is strongest?",
    options: [
      "Survey engineers once about which they enjoy more",
      "Randomly assign comparable feature tasks to both workflows and track defect rates & cycle time",
      "Compare senior engineers pair-programming with interns coding solo",
      "Count total lines of code written per day",
    ],
    correctOptionIndex: 1,
    explanation: "Randomized controlled comparison with objective metrics isolates the effect.",
  },
  {
    skill: "Vocabulary",
    question: "'Bottleneck' in systems writing refers to:",
    options: [
      "The fastest component in a pipeline",
      "The single stage constraining overall system throughput",
      "A redundant backup replica",
      "An unused configuration flag",
    ],
    correctOptionIndex: 1,
    explanation: "Throughput cannot exceed the capacity of its tightest constraint.",
  },
  {
    skill: "Comparison Clarity",
    question: "Select the sentence with valid logical comparison:",
    options: [
      "Python's ecosystem for ML is richer than Go.",
      "Python's ecosystem for ML is richer than Go's.",
      "Python's ecosystem is richer compared to Go.",
      "The latency of Redis is faster than PostgreSQL.",
    ],
    correctOptionIndex: 1,
    explanation: "Compares ecosystem to ecosystem ('Go's'), not ecosystem to a language.",
  },
  {
    skill: "Executive Summary",
    question: "Which bullet best conveys impact on a technical resume?",
    options: [
      "Worked on backend APIs and helped the team.",
      "Responsible for writing Python scripts for data.",
      "Redesigned ingestion pipeline in Python & Kafka, cutting p99 latency by 44% across 12M daily events.",
      "Used Kafka and Python at work every day.",
    ],
    correctOptionIndex: 2,
    explanation: "Action + technology + quantified business/system outcome.",
  },
  {
    skill: "Contextual Synonym",
    question: "'Ubiquitous' in 'JSON has become ubiquitous in web APIs' means:",
    options: ["obsolete", "present everywhere", "encrypted", "controversial"],
    correctOptionIndex: 1,
    explanation: "Ubiquitous means widespread / found everywhere.",
  },
  {
    skill: "Double Negative",
    question: "Which sentence is clear and free of double-negative confusion?",
    options: [
      "We cannot hardly deploy without integration tests.",
      "We rarely deploy without integration tests.",
      "There isn't no fallback configured.",
      "Do not never log raw secrets.",
    ],
    correctOptionIndex: 1,
    explanation: "Avoids 'cannot hardly', 'isn't no', and 'not never'.",
  },
  {
    skill: "Transition Words",
    question: "'Caching cuts read latency by 70%; _____, it introduces cache invalidation complexity.'",
    options: ["therefore", "consequently", "however", "similarly"],
    correctOptionIndex: 2,
    explanation: "Signals contrast/trade-off between benefit and added complexity.",
  },
  {
    skill: "Logical Equivalence",
    question: "'If all unit tests pass, the CI gate opens.' Which statement is logically equivalent?",
    options: [
      "If the CI gate opens, all unit tests passed.",
      "If the CI gate does not open, at least one unit test failed.",
      "If a unit test fails, the CI gate still opens.",
      "Only unit tests control the CI gate.",
    ],
    correctOptionIndex: 1,
    explanation: "Contrapositive of (P -> Q) is (~Q -> ~P).",
  },
  {
    skill: "Word Choice",
    question: "Choose the correct pair: 'The schema change did not _____ downstream consumers, and its _____ on query cost was minimal.'",
    options: ["effect / affect", "affect / effect", "affect / affect", "effect / effect"],
    correctOptionIndex: 1,
    explanation: "Verb 'affect' (influence), noun 'effect' (outcome).",
  },
  {
    skill: "Active vs Passive",
    question: "Which sentence uses crisp active voice for an RFC document?",
    options: [
      "The token will be verified by the gateway before routing.",
      "The API gateway verifies the JWT signature before routing.",
      "Verification of the token is performed prior to routing.",
      "It is required that the token be verified.",
    ],
    correctOptionIndex: 1,
    explanation: "Clear actor ('The API gateway') performs the verb ('verifies').",
  },
  {
    skill: "Reasoning",
    question: "Passage: 'Model A scores 99% accuracy on a dataset where 99% of samples are negative.' What is the key takeaway?",
    options: [
      "Model A is production-ready for fraud detection",
      "Accuracy alone is misleading on heavily imbalanced classes; recall/PR-AUC must be checked",
      "99% accuracy guarantees zero false negatives",
      "The dataset needs fewer positive examples",
    ],
    correctOptionIndex: 1,
    explanation: "Predicting all negatives gets 99% accuracy while catching 0% of positives.",
  },
  {
    skill: "Grammar",
    question: "Select the correct sentence:",
    options: [
      "Between you and I, the deployment window is tight.",
      "Between you and me, the deployment window is tight.",
      "Whom is leading the incident call?",
      "Each engineer submitted their own PRs and it were merged.",
    ],
    correctOptionIndex: 1,
    explanation: "Preposition 'between' takes object pronoun 'me'.",
  },
  {
    skill: "Precision",
    question: "'Latency' vs 'Throughput' — which statement is accurate?",
    options: [
      "They are identical metrics",
      "Latency measures time per request; throughput measures requests handled per unit time",
      "Higher latency always increases throughput",
      "Throughput is measured in milliseconds",
    ],
    correctOptionIndex: 1,
    explanation: "Latency = duration; throughput = rate.",
  },
  {
    skill: "Synthesis",
    question: "Which closing line works best in an interview follow-up thank-you note?",
    options: [
      "Give me the offer by Friday.",
      "Thanks for the chat, bye.",
      "Thank you for discussing the distributed caching challenges today; I'm excited about bringing my experience to the team.",
      "Please disregard my resume errors.",
    ],
    correctOptionIndex: 2,
    explanation: "Specific, appreciative, and reinforces role fit.",
  },
];

export const HARD_DATA_TECH_BANK = [
  {
    skill: "Regularization",
    question: "Why does L1 (Lasso) regularization tend to produce sparse feature weights compared to L2 (Ridge)?",
    options: [
      "L1 has a diamond constraint region whose corners lie on coordinate axes",
      "L1 uses a larger learning rate automatically",
      "L2 cannot be differentiated at zero",
      "L1 maximizes variance",
    ],
    correctOptionIndex: 0,
    explanation: "Loss contours frequently intersect the L1 diamond at axis corners, zeroing coefficients.",
  },
  {
    skill: "Transformers",
    question: "Why is dot-product attention scaled by 1/sqrt(d_k) before softmax?",
    options: [
      "To convert cosine similarity into Euclidean distance",
      "To prevent large dot products from pushing softmax into tiny-gradient saturation regions",
      "To double the number of attention heads",
      "To remove positional encoding",
    ],
    correctOptionIndex: 1,
    explanation: "Dot products grow with variance d_k; scaling stabilizes variance to 1 and keeps gradients healthy.",
  },
  {
    skill: "Imbalanced Metrics",
    question: "For fraud detection with 0.2% positive rate, which metric is most sensitive to false positives vs false negatives?",
    options: ["ROC-AUC", "Accuracy", "Precision-Recall AUC (PR-AUC)", "R-squared"],
    correctOptionIndex: 2,
    explanation: "ROC-AUC can look optimistically high due to huge true negatives; PR-AUC focuses on the minority positive class.",
  },
  {
    skill: "SQL Window Functions",
    question: "What is the key difference between RANK() and DENSE_RANK() on tied values [100, 100, 90]?",
    options: [
      "RANK outputs 1, 1, 3; DENSE_RANK outputs 1, 1, 2",
      "RANK outputs 1, 2, 3; DENSE_RANK outputs 1, 1, 3",
      "DENSE_RANK skips numbers after ties",
      "They are identical",
    ],
    correctOptionIndex: 0,
    explanation: "RANK leaves gaps after ties; DENSE_RANK assigns consecutive ranks.",
  },
  {
    skill: "Gradient Boosting",
    question: "In XGBoost, what does the `colsample_bytree` hyperparameter control?",
    options: [
      "Maximum depth of each tree",
      "Fraction of features randomly sampled per tree to reduce correlation and overfitting",
      "Learning rate decay schedule",
      "Number of missing values imputed",
    ],
    correctOptionIndex: 1,
    explanation: "Column subsampling introduces feature randomness like Random Forests.",
  },
  {
    skill: "Statistics",
    question: "If you run 20 independent A/B hypothesis tests at α = 0.05 when all null hypotheses are true, what is the probability of at least one false positive?",
    options: ["5.0%", "20.0%", "64.2%", "95.0%"],
    correctOptionIndex: 2,
    explanation: "1 - (1 - 0.05)^20 = 1 - 0.95^20 ≈ 64.2% (multiple comparisons problem).",
  },
  {
    skill: "PCA & Dimensionality",
    question: "What do the principal components in PCA correspond to mathematically?",
    options: [
      "Clusters from k-means",
      "Eigenvectors of the standardized data covariance matrix ordered by largest eigenvalues",
      "Weights of a logistic regression layer",
      "Random projections",
    ],
    correctOptionIndex: 1,
    explanation: "PCA finds orthogonal eigenvectors capturing maximum variance (eigenvalues).",
  },
  {
    skill: "Python Internals",
    question: "Why are Python lists faster for random indexing than linked lists, yet O(n) for `pop(0)`?",
    options: [
      "Python lists are contiguous arrays of object pointers, requiring element shifting on pop(0)",
      "Python lists are implemented as binary trees",
      "pop(0) triggers garbage collection every call",
      "Python lists store elements on disk",
    ],
    correctOptionIndex: 0,
    explanation: "Use collections.deque for O(1) popleft().",
  },
  {
    skill: "Data Leakage",
    question: "Which preprocessing step causes data leakage in cross-validation?",
    options: [
      "Fitting StandardScaler inside each training fold separately",
      "Fitting StandardScaler on the entire dataset before splitting train/validation",
      "Using stratified k-fold on imbalanced labels",
      "Logging validation loss after each epoch",
    ],
    correctOptionIndex: 1,
    explanation: "Computing global mean/std leaks validation distribution into training.",
  },
  {
    skill: "RAG & Vector Search",
    question: "What does HNSW (Hierarchical Navigable Small World) optimize in vector databases?",
    options: [
      "Exact brute-force SQL joins",
      "Sub-linear approximate nearest neighbor (ANN) vector search using multi-layer proximity graphs",
      "Lossless JPEG compression",
      "Training word embeddings from scratch",
    ],
    correctOptionIndex: 1,
    explanation: "HNSW enables millisecond ANN retrieval over millions of embeddings.",
  },
  {
    skill: "SQL Execution Order",
    question: "In which logical order does a SQL engine evaluate clauses?",
    options: [
      "SELECT -> FROM -> WHERE -> GROUP BY",
      "FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY",
      "WHERE -> FROM -> SELECT -> GROUP BY",
      "FROM -> SELECT -> WHERE -> HAVING",
    ],
    correctOptionIndex: 1,
    explanation: "That's why SELECT aliases cannot be referenced in WHERE.",
  },
  {
    skill: "Loss Functions",
    question: "Why is Binary Cross-Entropy preferred over MSE for logistic regression classification?",
    options: [
      "MSE with sigmoid is non-convex and suffers from vanishing gradients when predictions saturate",
      "MSE cannot take values between 0 and 1",
      "Cross-entropy requires no derivatives",
      "MSE only works for trees",
    ],
    correctOptionIndex: 0,
    explanation: "Log-loss cancels the sigmoid derivative saturation factor, keeping optimization convex.",
  },
  {
    skill: "Python Memory",
    question: "What is the purpose of `__slots__` in a Python class?",
    options: [
      "Enable multiple inheritance",
      "Prevent dynamic `__dict__` allocation per instance, saving memory and speeding attribute access",
      "Compile Python to C machine code",
      "Bypass the GIL",
    ],
    correctOptionIndex: 1,
    explanation: "`__slots__` replaces per-instance dict with fixed attribute offsets.",
  },
  {
    skill: "Bias-Variance",
    question: "Increasing `min_samples_leaf` in a Decision Tree primarily:",
    options: [
      "Decreases bias and increases variance",
      "Increases bias and decreases variance (reduces overfitting)",
      "Has no effect on tree depth",
      "Converts classification into clustering",
    ],
    correctOptionIndex: 1,
    explanation: "Requiring more samples per leaf smooths decision boundaries.",
  },
  {
    skill: "SQL Indexing",
    question: "Given a composite index `(user_id, created_at)`, which query CANNOT efficiently use the index prefix?",
    options: [
      "WHERE user_id = 42",
      "WHERE user_id = 42 AND created_at > '2026-01-01'",
      "WHERE created_at > '2026-01-01'",
      "ORDER BY user_id, created_at",
    ],
    correctOptionIndex: 2,
    explanation: "Leftmost prefix rule requires filtering on user_id first.",
  },
  {
    skill: "A/B Testing",
    question: "Why is 'peeking' at p-values daily and stopping an A/B test early problematic?",
    options: [
      "It shrinks sample size and inflates Type I (false positive) error rate",
      "It guarantees 100% statistical power",
      "It eliminates seasonality",
      "It reduces server CPU usage",
    ],
    correctOptionIndex: 0,
    explanation: "Repeated significance testing without sequential correction inflates false positives.",
  },
  {
    skill: "Deep Learning",
    question: "What problem do Residual Connections (skip connections) in ResNets solve?",
    options: [
      "Tokenization",
      "Degradation & vanishing gradients in very deep networks by allowing identity gradient flow",
      "Dataset labeling",
      "Replacing activation functions",
    ],
    correctOptionIndex: 1,
    explanation: "Identity shortcuts let gradients propagate directly through deep layers.",
  },
  {
    skill: "Time Series",
    question: "Why is standard random k-fold cross-validation invalid for forecasting time-series data?",
    options: [
      "It uses future observations to predict the past (temporal leakage)",
      "Time series have no variance",
      "RMSE cannot be computed on time series",
      "k-fold only supports categorical targets",
    ],
    correctOptionIndex: 0,
    explanation: "Use expanding/rolling window forward-chaining validation instead.",
  },
  {
    skill: "Feature Engineering",
    question: "When should Target Encoding be smoothed and computed out-of-fold?",
    options: [
      "Always, to prevent high-cardinality overfitting and target leakage",
      "Only for numerical features",
      "Never",
      "Only on the test set",
    ],
    correctOptionIndex: 0,
    explanation: "Out-of-fold + Bayesian smoothing avoids memorizing rare categories.",
  },
  {
    skill: "Distributed Data",
    question: "In Apache Spark, why does `reduceByKey` outperform `groupByKey` before aggregation?",
    options: [
      "reduceByKey performs map-side partial aggregation before shuffling data over the network",
      "groupByKey deletes duplicate keys",
      "reduceByKey skips partitioning",
      "groupByKey runs only on the driver",
    ],
    correctOptionIndex: 0,
    explanation: "Map-side combining drastically shrinks shuffle I/O.",
  },
  {
    skill: "LLM Fine-Tuning",
    question: "How does LoRA (Low-Rank Adaptation) reduce fine-tuning memory?",
    options: [
      "Freezes base weights and trains tiny low-rank decomposition matrices A and B (ΔW = BA)",
      "Deletes 90% of attention layers",
      "Trains only bias terms in FP64",
      "Converts transformers into decision trees",
    ],
    correctOptionIndex: 0,
    explanation: "Rank r << d reduces trainable parameters by orders of magnitude.",
  },
  {
    skill: "Probability Distributions",
    question: "Which distribution models the number of rare API failures occurring in a fixed 1-hour interval at constant average rate λ?",
    options: ["Uniform", "Poisson", "Cauchy", "Beta"],
    correctOptionIndex: 1,
    explanation: "Poisson models count of independent events in fixed time/space intervals.",
  },
  {
    skill: "Python Concurrency",
    question: "For CPU-bound NumPy/Python loops (not releasing the GIL), which concurrency model bypasses the CPython GIL?",
    options: ["threading", "asyncio", "multiprocessing", "generators"],
    correctOptionIndex: 2,
    explanation: "multiprocessing spawns separate OS processes, each with its own Python interpreter and GIL.",
  },
  {
    skill: "Evaluation",
    question: "What does Cosine Similarity ignore that Euclidean Distance captures?",
    options: ["Vector angle", "Vector magnitude (length)", "Sparsity", "Dimensionality"],
    correctOptionIndex: 1,
    explanation: "Cosine similarity measures only orientation between normalized vectors.",
  },
  {
    skill: "SQL Isolation",
    question: "Which anomaly is prevented by `REPEATABLE READ` in PostgreSQL MVCC?",
    options: ["Non-repeatable reads", "All network timeouts", "Disk corruption", "Syntax errors"],
    correctOptionIndex: 0,
    explanation: "Snapshot isolation guarantees consistent reads within the transaction.",
  },
  {
    skill: "Calibration",
    question: "Which loss/metric directly evaluates whether a model's predicted probabilities are well-calibrated?",
    options: ["Brier Score / Log Loss", "F1-Score at threshold 0.5", "Silhouette Score", "BLEU"],
    correctOptionIndex: 0,
    explanation: "Brier score and log-loss are proper scoring rules for probability calibration.",
  },
  {
    skill: "Optimization",
    question: "What does AdamW fix compared to standard Adam with L2 regularization?",
    options: [
      "Decouples weight decay from the adaptive gradient variance scaling",
      "Removes momentum completely",
      "Requires batch size = 1",
      "Uses second-order Hessian inversion",
    ],
    correctOptionIndex: 0,
    explanation: "Decoupled weight decay behaves consistently across adaptive learning rates.",
  },
  {
    skill: "Data Structures",
    question: "What is the time complexity of building a binary heap from an unsorted array of n elements using Floyd's bottom-up heapify?",
    options: ["O(n log n)", "O(n)", "O(log n)", "O(n^2)"],
    correctOptionIndex: 1,
    explanation: "Geometric series of heights yields linear O(n) build time.",
  },
  {
    skill: "MLOps",
    question: "What is 'concept drift' in a deployed ML model?",
    options: [
      "The relationship P(y|X) between features and target changes over time",
      "The model file moves to another S3 bucket",
      "GPU temperature rises",
      "Training accuracy reaches 100%",
    ],
    correctOptionIndex: 0,
    explanation: "Real-world label dynamics shift (e.g., new fraud patterns), requiring monitoring/retraining.",
  },
  {
    skill: "SQL Analytics",
    question: "Which clause defines a sliding 7-day rolling window in SQL?",
    options: [
      "ROWS BETWEEN 6 PRECEDING AND CURRENT ROW",
      "GROUP BY 7 DAYS",
      "HAVING COUNT(*) = 7",
      "LIMIT 7 OFFSET 0",
    ],
    correctOptionIndex: 0,
    explanation: "Window frame specification computes rolling aggregates per row.",
  },
];

export const HARD_SWE_TECH_BANK = [
  {
    skill: "Storage Engines",
    question: "Why do LSM-tree databases (RocksDB, Cassandra) achieve higher write throughput than B+ trees?",
    options: [
      "Appends go sequentially to an in-memory MemTable + WAL instead of random in-place disk page writes",
      "They never store data on disk",
      "They forbid secondary keys",
      "They execute all writes on the client browser",
    ],
    correctOptionIndex: 0,
    explanation: "Sequential WAL + MemTable flush converts random writes into sequential SSTable merges.",
  },
  {
    skill: "Distributed Systems",
    question: "According to the PACELC theorem, when there is NO network partition (P), what trade-off still exists?",
    options: [
      "Latency (L) vs Consistency (C)",
      "Encryption vs Compression",
      "RAM vs CPU",
      "SQL vs JSON",
    ],
    correctOptionIndex: 0,
    explanation: "Even without partitions (E = Else), replicating synchronously trades latency for consistency.",
  },
  {
    skill: "Databases & Concurrency",
    question: "What anomaly can occur under Snapshot Isolation (PostgreSQL REPEATABLE READ) that Serializable prevents?",
    options: ["Dirty Read", "Write Skew", "Lost Connection", "SQL Injection"],
    correctOptionIndex: 1,
    explanation: "Two concurrent transactions reading overlapping snapshots and updating disjoint rows cause write skew.",
  },
  {
    skill: "Networking",
    question: "Why does HTTP/3 (QUIC over UDP) eliminate TCP head-of-line blocking present in HTTP/2?",
    options: [
      "Independent streams over UDP mean packet loss in one stream does not stall other multiplexed streams",
      "HTTP/3 disables encryption",
      "UDP guarantees ordered delivery across all streams globally",
      "HTTP/3 runs without IP addresses",
    ],
    correctOptionIndex: 0,
    explanation: "QUIC handles stream loss independently rather than over a single TCP byte stream.",
  },
  {
    skill: "Consistent Hashing",
    question: "Why are virtual nodes (vnodes) used in consistent hashing rings?",
    options: [
      "To balance key distribution evenly and smooth load shifts when nodes join or fail",
      "To increase hash collision probability",
      "To eliminate replication",
      "To disable TLS",
    ],
    correctOptionIndex: 0,
    explanation: "Multiple ring positions per physical node reduce variance and hot spots.",
  },
  {
    skill: "Consensus",
    question: "In Raft consensus with a 5-node cluster, how many node failures can the cluster tolerate while maintaining quorum?",
    options: ["1", "2", "3", "4"],
    correctOptionIndex: 1,
    explanation: "Quorum = floor(5/2) + 1 = 3 nodes alive => tolerates 2 failures.",
  },
  {
    skill: "Microservices",
    question: "Why is the Saga pattern preferred over Two-Phase Commit (2PC) across independent microservices?",
    options: [
      "2PC holds locks across services and blocks on coordinator failure; Sagas use local transactions + compensating actions",
      "Sagas require zero error handling",
      "2PC works only in JavaScript",
      "Sagas guarantee linearizability without databases",
    ],
    correctOptionIndex: 0,
    explanation: "Sagas avoid distributed locking bottlenecks.",
  },
  {
    skill: "Event Loop",
    question: "In Node.js / browser JS, which queue drains BEFORE the next macrotask (`setTimeout`) callback runs?",
    options: ["Microtask queue (`Promise.then` / `queueMicrotask`)", "DNS lookup queue", "Worker pool", "Disk I/O queue"],
    correctOptionIndex: 0,
    explanation: "Microtasks drain completely after each call stack turn before the next macrotask.",
  },
  {
    skill: "Caching",
    question: "What is 'cache stampede' (thundering herd) and how do you prevent it?",
    options: [
      "Many requests miss an expired hot key simultaneously and hit the DB; prevent via request coalescing (singleflight) or jittered TTL",
      "Cache memory fills with cold keys; prevent by disabling TTL",
      "CPU cache misses; prevent by turning off L1 cache",
      "Browser cookie overflow",
    ],
    correctOptionIndex: 0,
    explanation: "Singleflight / mutex locks let only one caller recompute the key.",
  },
  {
    skill: "OS Internals",
    question: "What causes 'thrashing' in virtual memory systems?",
    options: [
      "Working sets exceed physical RAM, causing continuous page faults and disk swapping",
      "Too much free RAM",
      "CPU clock speed doubling",
      "Using SSDs instead of HDDs",
    ],
    correctOptionIndex: 0,
    explanation: "The OS spends more time paging than executing instructions.",
  },
  {
    skill: "Algorithms",
    question: "Which algorithm finds the shortest paths in a directed graph with negative edge weights (no negative cycles)?",
    options: ["Dijkstra", "Bellman-Ford", "Kruskal", "Prim"],
    correctOptionIndex: 1,
    explanation: "Dijkstra fails on negative edges; Bellman-Ford relaxes all edges V-1 times.",
  },
  {
    skill: "System Design",
    question: "Why use an Outbox Pattern when publishing events to Kafka after a PostgreSQL write?",
    options: [
      "Guarantees atomic DB commit + event persistence without dual-write inconsistency",
      "Compresses Kafka topics by 10x",
      "Bypasses database transactions",
      "Eliminates consumers",
    ],
    correctOptionIndex: 0,
    explanation: "Writing DB row + outbox row in one ACID transaction guarantees eventual delivery.",
  },
  {
    skill: "React & Frontend",
    question: "Why should array index NOT be used as React `key` for dynamic, reorderable lists?",
    options: [
      "Index keys tie component state/DOM nodes to positions rather than item identity, causing subtle state bugs on insert/reorder",
      "React forbids numbers as keys",
      "It doubles bundle size",
      "CSS stops applying",
    ],
    correctOptionIndex: 0,
    explanation: "Stable unique IDs preserve reconciliation accuracy.",
  },
  {
    skill: "Security",
    question: "How does `SameSite=Lax` / CSRF token protect against Cross-Site Request Forgery?",
    options: [
      "Prevents cross-origin sites from forging authenticated state-changing requests with ambient cookies",
      "Encrypts HTML tags",
      "Prevents SQL syntax errors",
      "Blocks DDoS SYN floods",
    ],
    correctOptionIndex: 0,
    explanation: "Restricts cross-site cookie attachment and validates origin-bound tokens.",
  },
  {
    skill: "Rate Limiting",
    question: "Compare Token Bucket vs Fixed Window Counter rate limiting:",
    options: [
      "Fixed Window allows 2x burst across boundary edges; Token Bucket enforces steady average rate with controlled burst",
      "Token Bucket cannot allow bursts",
      "Fixed Window uses O(n) per-request logs",
      "They are identical",
    ],
    correctOptionIndex: 0,
    explanation: "Boundary spikes at 00:59 and 01:00 double traffic in Fixed Window.",
  },
  {
    skill: "Databases",
    question: "Why does `SELECT *` hurt query performance on columnar or wide-row tables?",
    options: [
      "Prevents covering-index-only scans and increases disk I/O & network serialization",
      "Causes syntax errors in PostgreSQL",
      "Locks all tables exclusively",
      "Disables primary keys",
    ],
    correctOptionIndex: 0,
    explanation: "Projecting only needed columns enables index-only scans.",
  },
  {
    skill: "Concurrency",
    question: "What is the ABA problem in lock-free Compare-And-Swap (CAS) algorithms?",
    options: [
      "A value changes A -> B -> A between read and CAS, fooling CAS into thinking nothing changed; fixed with versioned pointers/tags",
      "Two threads deadlock on mutexes",
      "Cache line false sharing",
      "Stack overflow in recursion",
    ],
    correctOptionIndex: 0,
    explanation: "Tagged/stamped atomic references detect intermediate modifications.",
  },
  {
    skill: "CPU & Performance",
    question: "What is 'false sharing' in multithreaded programs?",
    options: [
      "Threads on different cores modify independent variables residing on the same 64-byte CPU cache line, causing cache invalidation ping-pong",
      "Sharing a single TCP port",
      "Two processes reading the same read-only file",
      "Memory leak in heap",
    ],
    correctOptionIndex: 0,
    explanation: "Pad hot atomic counters to cache-line boundaries.",
  },
  {
    skill: "Networking",
    question: "What happens during the TCP TIME_WAIT state, and why does it exist?",
    options: [
      "Waits 2×MSL so delayed duplicate packets expire and final ACK can be retransmitted cleanly",
      "Waits for DNS TTL",
      "Buffers HTTP headers",
      "Indicates kernel panic",
    ],
    correctOptionIndex: 0,
    explanation: "Prevents old packets from corrupting a new connection reusing the 4-tuple.",
  },
  {
    skill: "Kubernetes",
    question: "Difference between a Kubernetes `readinessProbe` and `livenessProbe` failure:",
    options: [
      "Readiness removes the pod from Service endpoints; Liveness restarts the container",
      "Both delete the cluster node",
      "Readiness restarts the container; Liveness removes traffic",
      "They are aliases",
    ],
    correctOptionIndex: 0,
    explanation: "Readiness gates traffic; Liveness recovers wedged processes.",
  },
  {
    skill: "API Design",
    question: "Why is cursor-based pagination preferred over `OFFSET / LIMIT` for deep feeds?",
    options: [
      "OFFSET scans & discards O(offset) rows and skips/duplicates items on concurrent inserts; cursors stay O(1) with index seek",
      "Cursors work without indexes",
      "OFFSET cannot sort descending",
      "Cursors disable caching",
    ],
    correctOptionIndex: 0,
    explanation: "Keyset pagination seeks directly via indexed `(created_at, id)`.",
  },
  {
    skill: "Algorithms",
    question: "What is the amortized time complexity of Disjoint Set Union (Union-Find) with path compression and union by rank?",
    options: ["O(log n)", "O(α(n)) — inverse Ackermann, effectively constant", "O(n)", "O(sqrt(n))"],
    correctOptionIndex: 1,
    explanation: "Tarjan's bound is O(α(n)).",
  },
  {
    skill: "Search & Indexing",
    question: "Which structure powers full-text search engines like Elasticsearch for fast term-to-document lookup?",
    options: ["Inverted Index", "Linked List", "Adjacency Matrix", "Bloom Filter alone"],
    correctOptionIndex: 0,
    explanation: "Maps tokens/terms to sorted posting lists of document IDs.",
  },
  {
    skill: "Probabilistic DS",
    question: "When a Bloom Filter returns 'probably in set' vs 'definitely not in set', which error is possible?",
    options: ["False positive only", "False negative only", "Both equally", "Neither"],
    correctOptionIndex: 0,
    explanation: "Bit collisions can produce false positives, never false negatives (without deletions).",
  },
  {
    skill: "Compilers",
    question: "What does Tail Call Optimization (TCO) allow?",
    options: [
      "Reuses the current stack frame for a recursive call in tail position, preventing stack overflow",
      "Converts recursion into multi-threading",
      "Eliminates heap allocation for arrays",
      "Encrypts bytecode",
    ],
    correctOptionIndex: 0,
    explanation: "Tail calls become jumps rather than growing the call stack.",
  },
  {
    skill: "Messaging",
    question: "In Kafka, what limits the maximum number of active consumers reading concurrently within a single consumer group for a topic?",
    options: ["The number of partitions in that topic", "Broker RAM", "ZooKeeper version", "Producer batch size"],
    correctOptionIndex: 0,
    explanation: "Each partition is assigned to at most one consumer within a group.",
  },
  {
    skill: "Observability",
    question: "Why is p99 latency more critical than average latency at large fan-out services?",
    options: [
      "If one page makes 50 downstream calls, the probability of hitting at least one slow p99 call is ~39% (tail amplification)",
      "Average latency is always higher than p99",
      "p99 ignores network time",
      "p99 equals median",
    ],
    correctOptionIndex: 0,
    explanation: "1 - 0.99^50 ≈ 39.5% of requests experience tail latency.",
  },
  {
    skill: "Web Performance",
    question: "What does `Cache-Control: stale-while-revalidate=60` instruct a CDN/browser to do?",
    options: [
      "Serve stale cached content immediately while asynchronously fetching a fresh copy in the background",
      "Never cache the response",
      "Block users for 60 seconds",
      "Delete cookies",
    ],
    correctOptionIndex: 0,
    explanation: "Delivers instant response while refreshing cache asynchronously.",
  },
  {
    skill: "ACID",
    question: "Which index scan avoids touching the heap table completely when all requested columns exist in the index?",
    options: ["Index-Only Scan", "Sequential Scan", "Bitmap Heap Scan", "Hash Join"],
    correctOptionIndex: 0,
    explanation: "Covering indexes satisfy queries purely from index pages.",
  },
  {
    skill: "Algorithms",
    question: "Why is QuickSort often faster in practice than MergeSort despite O(n^2) worst case?",
    options: [
      "In-place partitioning gives superior CPU cache locality and O(log n) auxiliary stack space",
      "QuickSort is always stable",
      "MergeSort has O(n^2) average case",
      "QuickSort uses no comparisons",
    ],
    correctOptionIndex: 0,
    explanation: "Contiguous in-place sweeps exploit L1/L2 cache lines.",
  },
];

export const HARD_DATA_CODING_BANK = [
  {
    skill: "Python / Streaming Median",
    question: "Implement a two-heap StreamingMedian class with add_num(num: float) -> None and median() -> float in O(log n) insert and O(1) query time, handling negative numbers and duplicates.",
    starterCode: "import heapq\n\nclass StreamingMedian:\n    def __init__(self):\n        self.low = []   # max-heap via negation\n        self.high = []  # min-heap\n\n    def add_num(self, num: float) -> None:\n        pass\n\n    def median(self) -> float:\n        pass"
  },
  {
    skill: "SQL / Sessionization",
    question: "Given table events(user_id, event_ts), write a PostgreSQL query to assign a monotonically increasing session_id per user where a gap > 30 minutes starts a new session, then return average events per session.",
    starterCode: "WITH ordered AS (\n  -- Compute LAG(event_ts) partitioned by user_id\n  SELECT user_id, event_ts FROM events\n)\nSELECT * FROM ordered;"
  },
  {
    skill: "NumPy / Vectorized Cosine Matrix",
    question: "Given X of shape (N, D) and Y of shape (M, D) with possible zero vectors, compute the pairwise cosine similarity matrix S of shape (N, M) purely using vectorized NumPy without division-by-zero NaNs.",
    starterCode: "import numpy as np\n\ndef cosine_matrix(X: np.ndarray, Y: np.ndarray) -> np.ndarray:\n    # Return (N, M) matrix safely clamped against zero norms\n    pass"
  },
  {
    skill: "ML / ROC-AUC from Scratch",
    question: "Implement compute_roc_auc(y_true, y_score) in O(n log n) time without sklearn, properly handling tied predicted scores via average rank assignment.",
    starterCode: "def compute_roc_auc(y_true: list[int], y_score: list[float]) -> float:\n    # Handle ties with average ranks\n    pass"
  },
  {
    skill: "ML / Reservoir Sampling",
    question: "Implement weighted reservoir sampling (Efraimidis-Spirakis A-Res algorithm) to select k items in a single streaming pass without knowing stream length N upfront.",
    starterCode: "import heapq, random\n\ndef weighted_reservoir(stream, k: int):\n    # stream yields (item, positive_weight)\n    pass"
  },
  {
    skill: "SQL / Consecutive Active Days",
    question: "From logins(user_id, login_date), find all users who logged in on at least 5 consecutive calendar days (deduplicating multiple logins on the same date).",
    starterCode: "WITH dedup AS (\n  SELECT DISTINCT user_id, login_date FROM logins\n)\nSELECT * FROM dedup;"
  },
  {
    skill: "Deep Learning / Scaled Dot-Product Attention",
    question: "Implement causal scaled dot-product self-attention with numeric stability (log-sum-exp softmax subtraction) and additive upper-triangular -inf mask in NumPy.",
    starterCode: "import numpy as np\n\ndef causal_attention(Q: np.ndarray, K: np.ndarray, V: np.ndarray) -> np.ndarray:\n    # Shapes: (B, T, D)\n    pass"
  },
  {
    skill: "SQL / Rolling 7-Day Revenue",
    question: "Using orders(order_date, amount), produce daily totals and the exact 7-day trailing rolling average even when certain calendar dates have zero orders.",
    starterCode: "-- Generate date spine and compute 7-day RANGE/ROWS window\nSELECT order_date, amount FROM orders;"
  },
  {
    skill: "Python / Feature Store Point-in-Time Join",
    question: "Implement an as-of join point_in_time_join(labels, features) where each label event at timestamp t receives the latest feature row for that entity with feature_ts <= t in O((N+M) log(N+M)).",
    starterCode: "def point_in_time_join(labels: list[dict], features: list[dict]) -> list[dict]:\n    # Each dict has entity_id, ts, value\n    pass"
  },
  {
    skill: "ML / Numerically Stable Log-Loss & Gradient",
    question: "Implement binary cross-entropy loss and weight gradient for logistic regression with L2 regularization using softplus/clipping to avoid exp overflow.",
    starterCode: "import numpy as np\n\ndef logreg_loss_grad(X: np.ndarray, y: np.ndarray, w: np.ndarray, reg: float):\n    # Return (loss, grad_w)\n    pass"
  },
  {
    skill: "SQL / Funnel Drop-Off Analysis",
    question: "Given funnel_events(user_id, step, ts) with steps ('view', 'cart', 'checkout', 'purchase'), write one SQL query returning strict ordered conversion rates where each step occurs after the previous step within 24h.",
    starterCode: "SELECT step, COUNT(DISTINCT user_id) AS users\nFROM funnel_events\nGROUP BY step;"
  },
  {
    skill: "Statistics / Permutation Test P-Value",
    question: "Write an exact/Monte-Carlo two-sample permutation test comparing difference in medians between control and treatment arrays with deterministic RNG seed.",
    starterCode: "import numpy as np\n\ndef permutation_pvalue(control: np.ndarray, treat: np.ndarray, n_resamples: int = 5000, seed: int = 42) -> float:\n    pass"
  },
  {
    skill: "Python / Byte-Pair Encoding (BPE) Merge Step",
    question: "Implement train_bpe(corpus_tokens, num_merges) returning the ordered merge rules and vocabulary updates using most frequent adjacent symbol pairs (lexicographic tie-break).",
    starterCode: "def train_bpe(word_freqs: dict[tuple[str, ...], int], num_merges: int) -> list[tuple[str, str]]:\n    pass"
  },
  {
    skill: "ML / K-Means++ Initialization",
    question: "Implement K-Means++ centroid seeding choosing the first centroid uniformly and subsequent centroids proportional to squared distance D(x)^2 to the nearest existing centroid.",
    starterCode: "import numpy as np\n\ndef kmeans_plus_plus(X: np.ndarray, k: int, seed: int = 0) -> np.ndarray:\n    pass"
  },
  {
    skill: "SQL / Top-K Per Department With Ties",
    question: "Given employees(id, dept_id, salary), return the top 3 distinct salary tiers per department sorted by dept_id ASC, salary DESC without skipping tied earners.",
    starterCode: "SELECT id, dept_id, salary\nFROM employees;"
  },
  {
    skill: "ML / Decision Tree Gini Split Finder",
    question: "Given continuous feature column x and binary target y, find the threshold maximizing information gain (lowest weighted Gini impurity) in O(n log n) via single sorted scan.",
    starterCode: "def best_gini_split(x: list[float], y: list[int]) -> tuple[float, float]:\n    # Return (best_threshold, best_weighted_gini)\n    pass"
  },
  {
    skill: "NLP / BM25 Document Scorer",
    question: "Implement a BM25 inverted-index ranker supporting fit(docs) and query(terms, top_k, k1=1.5, b=0.75) with IDF smoothing.",
    starterCode: "import math\n\nclass BM25:\n    def __init__(self, k1: float = 1.5, b: float = 0.75):\n        self.k1 = k1\n        self.b = b\n\n    def fit(self, docs: list[list[str]]):\n        pass\n\n    def top_k(self, query_terms: list[str], k: int) -> list[tuple[int, float]]:\n        pass"
  },
  {
    skill: "SQL / Overlapping Subscription Intervals",
    question: "Given subscriptions(user_id, start_date, end_date), merge overlapping or adjacent intervals per user and return total active subscribed days per user.",
    starterCode: "WITH sorted AS (\n  SELECT user_id, start_date, end_date FROM subscriptions\n)\nSELECT * FROM sorted;"
  },
  {
    skill: "Deep Learning / Adam Optimizer Step",
    question: "Implement AdamW parameter update step maintaining first/second moment vectors, bias correction, and decoupled weight decay.",
    starterCode: "import numpy as np\n\nclass AdamW:\n    def __init__(self, lr=1e-3, beta1=0.9, beta2=0.999, eps=1e-8, wd=1e-2):\n        self.lr, self.beta1, self.beta2, self.eps, self.wd = lr, beta1, beta2, eps, wd\n        self.t = 0\n\n    def step(self, param: np.ndarray, grad: np.ndarray, m: np.ndarray, v: np.ndarray):\n        pass"
  },
  {
    skill: "ML / Stratified K-Fold Splitter",
    question: "Implement deterministic stratified_kfold(y, n_splits, seed) yielding (train_idx, val_idx) preserving class proportions within +-1 sample per fold.",
    starterCode: "import random\n\ndef stratified_kfold(y: list[int], n_splits: int, seed: int = 42):\n    pass"
  },
  {
    skill: "SQL / Cohort Retention Matrix",
    question: "From users(user_id, signup_month) and activity(user_id, active_month), compute month-0 through month-3 cohort retention percentages.",
    starterCode: "SELECT u.signup_month, a.active_month, COUNT(DISTINCT a.user_id)\nFROM users u LEFT JOIN activity a ON u.user_id = a.user_id\nGROUP BY 1, 2;"
  },
  {
    skill: "Python / Sliding Window Quantile",
    question: "Compute the p-th percentile across every sliding window of size w in a stream of length n better than O(n * w log w) using balanced structures / two heaps + lazy deletion.",
    starterCode: "def sliding_quantile(nums: list[float], w: int, q: float) -> list[float]:\n    pass"
  },
  {
    skill: "ML / Sparse Matrix CSR Multiply",
    question: "Implement sparse CSR matrix-vector multiplication y = A @ x from (data, indices, indptr) arrays without converting to dense.",
    starterCode: "def csr_matvec(data: list[float], indices: list[int], indptr: list[int], x: list[float]) -> list[float]:\n    pass"
  },
  {
    skill: "GenAI / Maximal Marginal Relevance (MMR)",
    question: "Implement mmr_select(query_emb, doc_embs, k, lambda_param=0.7) returning top k diverse document indices balancing query relevance and inter-doc dissimilarity.",
    starterCode: "import numpy as np\n\ndef mmr_select(query_emb: np.ndarray, doc_embs: np.ndarray, k: int, lam: float = 0.7) -> list[int]:\n    pass"
  },
  {
    skill: "Statistics / Cuped Variance Reduction",
    question: "Implement compute_cuped(y_post, x_pre, treat_mask) returning adjusted uplift estimate and variance reduction percentage using optimal theta = Cov(Y, X) / Var(X).",
    starterCode: "import numpy as np\n\ndef compute_cuped(y_post: np.ndarray, x_pre: np.ndarray, treat: np.ndarray) -> tuple[float, float]:\n    pass"
  },
  {
    skill: "SQL / Median Without PERCENTILE_CONT",
    question: "Write an ANSI-compatible SQL query (using ROW_NUMBER and COUNT window functions only) to compute the exact median transaction amount per country.",
    starterCode: "SELECT country, amount FROM transactions;"
  },
  {
    skill: "ML / BatchNorm Forward & Running Stats",
    question: "Implement 1D Batch Normalization forward pass supporting training mode (EMA update of running mean/var) and inference mode.",
    starterCode: "import numpy as np\n\nclass BatchNorm1D:\n    def __init__(self, dim: int, momentum: float = 0.1, eps: float = 1e-5):\n        self.gamma = np.ones(dim)\n        self.beta = np.zeros(dim)\n        self.running_mean = np.zeros(dim)\n        self.running_var = np.ones(dim)\n        self.momentum, self.eps = momentum, eps\n\n    def forward(self, x: np.ndarray, training: bool = True) -> np.ndarray:\n        pass"
  },
  {
    skill: "Python / DAG Topological Scheduler",
    question: "Given ML pipeline tasks and dependency edges (u -> v), detect cycles or return execution waves (parallel batches) minimizing total makespan.",
    starterCode: "def schedule_dag(tasks: list[str], edges: list[tuple[str, str]]) -> list[list[str]]:\n    pass"
  },
  {
    skill: "ML / Calibration Expected Error (ECE)",
    question: "Implement expected_calibration_error(y_true, probs, n_bins=10) partitioning confidence [0,1] into equal-width bins and summing weighted |acc - conf|.",
    starterCode: "import numpy as np\n\ndef expected_calibration_error(y_true: np.ndarray, probs: np.ndarray, n_bins: int = 10) -> float:\n    pass"
  },
  {
    skill: "GenAI / Token-Budgeted Recursive Chunker",
    question: "Implement chunk_document(text, max_tokens, overlap_tokens, token_fn) splitting hierarchically on paragraphs, sentences, then words while preserving overlap without infinite loops.",
    starterCode: "def chunk_document(text: str, max_tokens: int, overlap: int, token_fn) -> list[str]:\n    pass"
  }
];

export const HARD_SWE_CODING_BANK = [
  {
    skill: "Cache / LFU Eviction",
    question: "Design an LFU Cache supporting get(key) and put(key, value) in strict O(1) average time using doubly linked frequency buckets and a min_freq pointer.",
    starterCode: "class LFUCache:\n    def __init__(self, capacity: int):\n        self.cap = capacity\n\n    def get(self, key: int) -> int:\n        pass\n\n    def put(self, key: int, value: int) -> None:\n        pass"
  },
  {
    skill: "Graphs / Dijkstra With K Stops",
    question: "Find the cheapest flight price from src to dst with at most k intermediate stops. Avoid suboptimal pruning bugs where higher cost reaches a node with fewer stops.",
    starterCode: "def find_cheapest_price(n: int, flights: list[list[int]], src: int, dst: int, k: int) -> int:\n    pass"
  },
  {
    skill: "Systems / Token Bucket Rate Limiter",
    question: "Implement a thread-safe per-tenant Token Bucket Rate Limiter supporting dynamic burst capacity, fractional refill rate (tokens/sec), and idle tenant memory cleanup.",
    starterCode: "import threading, time\n\nclass RateLimiter:\n    def __init__(self, rate: float, capacity: int):\n        self.rate = rate\n        self.capacity = capacity\n        self.lock = threading.Lock()\n\n    def allow(self, client_id: str, tokens: int = 1) -> bool:\n        pass"
  },
  {
    skill: "Trees / Serialize & Deserialize N-ary Tree",
    question: "Serialize an arbitrary N-ary tree into a compact lossless string and reconstruct the exact node structure handling empty children and arbitrary integer values.",
    starterCode: "class Node:\n    def __init__(self, val: int, children=None):\n        self.val = val\n        self.children = children or []\n\ndef serialize(root: Node | None) -> str:\n    pass\n\ndef deserialize(data: str) -> Node | None:\n    pass"
  },
  {
    skill: "Dynamic Programming / Edit Distance With Ops",
    question: "Compute minimum Levenshtein distance between word1 and word2 in O(min(m, n)) space, or reconstruct the sequence of insert/delete/replace operations.",
    starterCode: "def min_edit_distance(word1: str, word2: str) -> int:\n    pass"
  },
  {
    skill: "Interval Scheduling / Meeting Rooms III",
    question: "Given n rooms (0..n-1) and sorted/unsorted meeting intervals [start, end), assign each meeting to the lowest-numbered free room (or delay while keeping duration), returning the room hosting the most meetings.",
    starterCode: "import heapq\n\ndef most_booked(n: int, meetings: list[list[int]]) -> int:\n    pass"
  },
  {
    skill: "Monotonic Stack / Largest Rectangle in Histogram",
    question: "Compute the largest rectangular area in a histogram of bar heights in single-pass O(n) time and O(n) space.",
    starterCode: "def largest_rectangle(heights: list[int]) -> int:\n    pass"
  },
  {
    skill: "Concurrency / Bounded Blocking Queue",
    question: "Implement a thread-safe BoundedBlockingQueue with enqueue, dequeue, and size using Condition variables supporting multiple concurrent producers and consumers without spurious wakeup bugs.",
    starterCode: "import threading\n\nclass BoundedBlockingQueue:\n    def __init__(self, capacity: int):\n        self.cap = capacity\n        self.cond = threading.Condition()\n\n    def enqueue(self, item) -> None:\n        pass\n\n    def dequeue(self):\n        pass"
  },
  {
    skill: "Graphs / Alien Dictionary",
    question: "Given a sorted list of words from an alien language, derive a valid character ordering using topological sort, returning '' if inconsistent (prefix conflict or cycle).",
    starterCode: "def alien_order(words: list[str]) -> str:\n    pass"
  },
  {
    skill: "Tries / Word Search II",
    question: "Given an m x n character board and list of words, find all words present on the board by pruning Trie branches once words are matched.",
    starterCode: "def find_words(board: list[list[str]], words: list[str]) -> list[str]:\n    pass"
  },
  {
    skill: "Distributed Systems / Consistent Hashing Ring",
    question: "Implement a Consistent Hash Ring with virtual nodes (vnodes), add_node, remove_node, and O(log V) binary-search get_node(key) routing.",
    starterCode: "import bisect, hashlib\n\nclass HashRing:\n    def __init__(self, replicas: int = 100):\n        self.replicas = replicas\n\n    def add_node(self, node: str) -> None:\n        pass\n\n    def remove_node(self, node: str) -> None:\n        pass\n\n    def get_node(self, key: str) -> str | None:\n        pass"
  },
  {
    skill: "Binary Search / Median of Two Sorted Arrays",
    question: "Find the median of two sorted integer arrays nums1 (len m) and nums2 (len n) in O(log(min(m, n))) time.",
    starterCode: "def find_median_sorted_arrays(nums1: list[int], nums2: list[int]) -> float:\n    pass"
  },
  {
    skill: "Linked Lists / Reverse Nodes in K-Group",
    question: "Reverse nodes of a singly linked list k at a time in O(1) extra memory; leave trailing nodes (< k) in original order.",
    starterCode: "class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val, self.next = val, next\n\ndef reverse_k_group(head: ListNode | None, k: int) -> ListNode | None:\n    pass"
  },
  {
    skill: "Union-Find / Accounts Merge",
    question: "Merge accounts sharing any email address using Disjoint Set Union with path compression and union by rank, returning sorted email lists in O(N log N).",
    starterCode: "def accounts_merge(accounts: list[list[str]]) -> list[list[str]]:\n    pass"
  },
  {
    skill: "Sliding Window / Minimum Window Substring",
    question: "Return the minimum window substring of s containing all characters of t (including multiplicities) in O(|s| + |t|) time.",
    starterCode: "def min_window(s: str, t: str) -> str:\n    pass"
  },
  {
    skill: "Graphs / Critical Connections (Tarjan Bridges)",
    question: "Find all bridge edges in an undirected connected network of n servers whose removal disconnects the graph using Tarjan's discovery & low-link algorithm in O(V + E).",
    starterCode: "def critical_connections(n: int, connections: list[list[int]]) -> list[list[int]]:\n    pass"
  },
  {
    skill: "Dynamic Programming / Burst Balloons",
    question: "Given balloon values nums, determine maximum coins obtainable by bursting balloons wisely using interval DP in O(n^3) time.",
    starterCode: "def max_coins(nums: list[int]) -> int:\n    pass"
  },
  {
    skill: "Bit Manipulation / Single Number III & Trie XOR",
    question: "Given an integer array nums, find the maximum bitwise XOR of any two elements in O(n * 32) time using a bitwise prefix Trie.",
    starterCode: "def find_maximum_xor(nums: list[int]) -> int:\n    pass"
  },
  {
    skill: "Design / Time-Based Key-Value Store",
    question: "Implement TimeMap supporting set(key, value, timestamp) and get(key, timestamp) returning largest prev_timestamp <= timestamp in O(log n) using binary search.",
    starterCode: "import bisect\n\nclass TimeMap:\n    def __init__(self):\n        pass\n\n    def set(self, key: str, value: str, timestamp: int) -> None:\n        pass\n\n    def get(self, key: str, timestamp: int) -> str:\n        pass"
  },
  {
    skill: "Intervals / Skyline Problem",
    question: "Given building rectangles [left, right, height], compute the outer skyline contour key points eliminating redundant collinear horizontal heights in O(n log n).",
    starterCode: "def get_skyline(buildings: list[list[int]]) -> list[list[int]]:\n    pass"
  },
  {
    skill: "Backtracking / Expression Add Operators",
    question: "Given digit string num and target integer, insert '+', '-', or '*' (respecting operator precedence and disallowing leading zeros) to form all expressions evaluating to target.",
    starterCode: "def add_operators(num: str, target: int) -> list[str]:\n    pass"
  },
  {
    skill: "Trees / Binary Tree Maximum Path Sum",
    question: "Return the maximum sum of any non-empty path between any two nodes in a binary tree (paths may contain negative node values and need not pass through root).",
    starterCode: "def max_path_sum(root) -> int:\n    pass"
  },
  {
    skill: "String Matching / KMP Substring Search",
    question: "Implement Knuth-Morris-Pratt (KMP) LPS prefix table builder and return all starting indices of pattern in text in worst-case O(n + m) time.",
    starterCode: "def kmp_search(text: str, pattern: str) -> list[int]:\n    pass"
  },
  {
    skill: "Segment Tree / Range Sum Mutable",
    question: "Implement a Segment Tree supporting update(index, val) and sum_range(left, right) in O(log n) worst-case time per query.",
    starterCode: "class NumArray:\n    def __init__(self, nums: list[int]):\n        pass\n\n    def update(self, index: int, val: int) -> None:\n        pass\n\n    def sum_range(self, left: int, right: int) -> int:\n        pass"
  },
  {
    skill: "Concurrency / Read-Write Lock With Writer Preference",
    question: "Implement a writer-preferring ReadWriteLock preventing writer starvation under heavy concurrent readers.",
    starterCode: "import threading\n\nclass RWLock:\n    def __init__(self):\n        self.cond = threading.Condition()\n\n    def acquire_read(self) -> None: pass\n    def release_read(self) -> None: pass\n    def acquire_write(self) -> None: pass\n    def release_write(self) -> None: pass"
  },
  {
    skill: "Graphs / Word Ladder II (All Shortest Paths)",
    question: "Return all shortest transformation sequences from beginWord to endWord changing one letter per step within wordList using bidirectional/layered BFS + DFS reconstruction.",
    starterCode: "def find_ladders(begin_word: str, end_word: str, word_list: list[str]) -> list[list[str]]:\n    pass"
  },
  {
    skill: "DP / Regular Expression Matching",
    question: "Implement full-string matching supporting '.' (any single char) and '*' (zero or more of preceding element) in O(m * n) dynamic programming.",
    starterCode: "def is_match(s: str, p: str) -> bool:\n    pass"
  },
  {
    skill: "Design / Snapshot Array",
    question: "Implement SnapshotArray(length) supporting set(index, val), snap() -> snap_id, and get(index, snap_id) without copying the whole array on every snap.",
    starterCode: "import bisect\n\nclass SnapshotArray:\n    def __init__(self, length: int):\n        pass\n\n    def set(self, index: int, val: int) -> None: pass\n    def snap(self) -> int: pass\n    def get(self, index: int, snap_id: int) -> int: pass"
  },
  {
    skill: "Heaps / Smallest Range Covering K Sorted Lists",
    question: "Given k sorted integer lists, find the smallest closed interval [a, b] containing at least one element from each list in O(N log k) time.",
    starterCode: "import heapq\n\ndef smallest_range(nums: list[list[int]]) -> list[int]:\n    pass"
  },
  {
    skill: "Systems / Distributed Lock Lease Manager",
    question: "Implement an in-memory LeaseManager supporting acquire(key, owner, ttl_sec) -> fencing_token, renew(key, owner, token, ttl_sec) -> bool, and monotonic fencing tokens.",
    starterCode: "class LeaseManager:\n    def __init__(self):\n        self.token_counter = 0\n\n    def acquire(self, key: str, owner: str, ttl_sec: float) -> int | None:\n        pass\n\n    def renew(self, key: str, owner: str, token: int, ttl_sec: float) -> bool:\n        pass"
  }
];

export function shuffleAndTake(items, count) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
