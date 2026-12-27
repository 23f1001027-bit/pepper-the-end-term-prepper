import type { Concept } from "../types";

/**
 * Week 4 explainer — RAG: letting an LLM answer from your own documents.
 * Each idea: plain words, a picture to poke, 2–3 lines to remember, a few words decoded, one easy check.
 * Anything technical lives in "deeper" (optional, folded away).
 */
export const concepts: Concept[] = [
  // ─────────────────────────── MUST KNOW ───────────────────────────
  {
    id: "rag",
    ga: ["ga5/rag-gauntlet"],
    title: "RAG: an open-book exam for the model",
    kicker: "look it up first, then answer",
    color: "teal",
    visual: "rag-pipeline",
    tier: "must",
    minutes: 5,
    simple: [
      "An LLM only knows what it saw in training. It has never read **your** company handbook, last week's notes or today's prices. Ask it anyway and it may confidently make something up.",
      "**RAG** (retrieval-augmented generation) fixes this like an open-book exam. Before answering, your code **searches your documents** for the few passages that matter, **pastes them into the prompt**, and asks the model to answer **only from those passages**.",
      "Done well, the answer comes with **citations** (which passage each claim came from), and the model says “I don't know” when the passages don't cover the question. That's called **grounding**.",
    ],
    remember: [
      "RAG = retrieve the right passages → put them in the prompt → answer from them.",
      "Bad retrieval = bad answer. The model can only be as good as what you hand it.",
      "Ask for citations and allow “I don't know”: that keeps answers grounded.",
    ],
    terms: [
      { term: "Retrieval", def: "Finding the passages most related to the question, usually with embeddings and/or keyword search." },
      { term: "Grounding", def: "Making every claim in the answer traceable to a provided passage." },
      { term: "Hallucination", def: "A fluent, confident answer that isn't supported by any source." },
    ],
    deeper: [
      "The usual pipeline: split documents into chunks → embed each chunk → store vectors in a vector database. At question time: embed the question → find the nearest chunks → build the prompt → generate.",
      "A citation is only useful if it's checked. A model can invent a plausible-looking citation, so strict systems verify that the quoted text really appears in the cited chunk.",
    ],
    quiz: [
      {
        id: "rag-q1",
        q: "A RAG chatbot gives a wrong answer. The right passage was never retrieved. What's the most useful fix to look at first?",
        options: ["Improve retrieval (chunking, search, ranking)", "Use a bigger LLM", "Raise the temperature", "Remove the citations"],
        answer: 0,
        why: "If the right passage never reaches the prompt, no model can answer from it. Retrieval is the first thing to fix.",
      },
    ],
  },
  {
    id: "chunking",
    title: "Chunking: cutting documents into bite-sized pieces",
    kicker: "too big is vague, too small loses the plot",
    color: "yellow",
    visual: "chunker",
    tier: "must",
    minutes: 5,
    simple: [
      "You can't paste a whole 300-page manual into every prompt, and one embedding for an entire book would be a blur. So documents are cut into **chunks**, and each chunk is searched on its own.",
      "Chunk size is a trade-off. **Too big**: one chunk covers many topics, so its meaning is fuzzy and it wastes prompt space. **Too small**: a sentence loses its context (“It costs ₹500”: what does?).",
      "Smarter cuts follow the document's shape: split on **sentences or paragraphs**, or on **headings**, and add a little **overlap** so an idea isn't chopped in half at a boundary.",
    ],
    remember: [
      "Chunk size is a trade-off: precise but context-poor vs. rich but fuzzy.",
      "Cut on natural boundaries (paragraphs, headings), with a little overlap.",
      "A chunk that splits the answer in two is a classic, silent RAG failure.",
    ],
    terms: [
      { term: "Chunk", def: "A small piece of a document that gets its own embedding and can be retrieved on its own." },
      { term: "Overlap", def: "Repeating the last bit of one chunk at the start of the next, so ideas aren't cut off." },
      { term: "Parent–child", def: "Search with small chunks for precision, but hand the model the bigger section they came from." },
    ],
    deeper: [
      "Semantic chunking places cuts where the meaning shifts, by comparing embeddings of neighbouring sentences.",
      "Keep metadata with each chunk (document title, section heading, date, who may see it). It's useful for filtering and for citations.",
    ],
    quiz: [
      {
        id: "chunking-q1",
        q: "Fixed 200-character chunks keep splitting refund rules mid-sentence. What's the best first change?",
        options: ["Make chunks 20 characters", "Stop chunking and embed the whole manual", "Split on paragraphs or headings, with some overlap", "Shuffle the chunks"],
        answer: 2,
        why: "Natural boundaries keep complete ideas together, and overlap protects anything near a cut.",
      },
    ],
  },
  {
    id: "hybrid",
    title: "Hybrid search: meaning + exact words",
    kicker: "two search engines, one ranked list",
    color: "blue",
    visual: "hybrid-rrf",
    tier: "must",
    minutes: 5,
    simple: [
      "Embedding search (**dense**) is great at meaning: “laptop won't start” finds “PC fails to boot”. But it's surprisingly bad at **exact things**: error codes, product IDs, names, numbers. To an embedding, `E-4021` and `E-4012` look almost the same.",
      "Classic **keyword search** (**BM25**, a smarter word count) is the opposite: precise on exact words, blind to synonyms.",
      "**Hybrid search** runs both and merges the two ranked lists. A simple, popular way to merge is **Reciprocal Rank Fusion (RRF)**: each document scores more the higher it ranks in each list, so anything near the top of either list rises.",
    ],
    remember: [
      "Dense = meaning. Keyword (BM25) = exact words, codes and names.",
      "Hybrid runs both and fuses the rankings, often with RRF.",
      "RRF only uses ranks, so you don't have to compare two different score scales.",
    ],
    terms: [
      { term: "Dense retrieval", def: "Search by embedding similarity: finds related meaning." },
      { term: "BM25", def: "A keyword ranking formula: rewards rare words that appear in a document, without over-rewarding repeats." },
      { term: "RRF", def: "Reciprocal Rank Fusion: score = sum of 1 / (k + rank) across the lists. Typical k = 60." },
    ],
    deeper: [
      "Why ranks, not scores? A cosine of 0.82 and a BM25 score of 14.3 aren't on the same scale. Ranks are.",
      "Learned sparse models (like SPLADE) sit in between: keyword-style vectors that also expand to related words.",
    ],
    quiz: [
      {
        id: "hybrid-q1",
        q: "Users search for exact SKU codes like “SKU-88213” and embedding search returns similar-looking codes. What helps most?",
        options: ["A bigger embedding model", "Raising the temperature", "Adding keyword (BM25) search and fusing the results", "Shorter chunks"],
        answer: 2,
        why: "Exact identifiers are where keyword search shines. Hybrid search keeps the semantic strengths too.",
      },
    ],
  },
  {
    id: "reranking",
    title: "Reranking: a careful second look",
    kicker: "cast a wide net, then pick the best",
    color: "pink",
    visual: "rerank",
    tier: "must",
    minutes: 4,
    simple: [
      "Fast search compares your question with millions of chunks, so it has to be quick and a bit rough. Its top 3 are often “close but not quite”.",
      "**Reranking** adds a second, slower, smarter stage: take the top 20–50 candidates and let a **reranker** model read the question and each candidate **together**, then re-order them. Only the best few go to the LLM.",
      "It's like a recruiter skimming 500 CVs for keywords, then a manager reading the top 20 properly.",
    ],
    remember: [
      "Two stages: fast retrieval for recall, slow reranker for precision.",
      "A cross-encoder reads question + passage together, so it judges relevance better.",
      "Rerank a shortlist (tens), never the whole collection: it's too slow for that.",
    ],
    terms: [
      { term: "Bi-encoder", def: "Embeds question and passage separately, then compares vectors. Fast, used for first-stage search." },
      { term: "Cross-encoder", def: "Reads question and passage side by side and outputs one relevance score. Slower, more accurate." },
      { term: "Recall vs precision", def: "Recall: did we find the right passage somewhere? Precision: is what we kept actually relevant?" },
    ],
    deeper: [
      "Hosted rerank APIs and small local rerankers both exist. Measure: reranking adds latency per query.",
      "Late-interaction models (like ColBERT) compare word by word, sitting between bi-encoders and cross-encoders in cost.",
    ],
    quiz: [
      {
        id: "reranking-q1",
        q: "Why not use the cross-encoder to search all 2 million chunks directly?",
        options: ["It can't read English", "It only works on images", "It needs no question", "It must score every pair one by one, which is far too slow at that scale"],
        answer: 3,
        why: "A cross-encoder can't precompute anything: each (question, passage) pair needs its own pass. Fine for 30, hopeless for millions.",
      },
    ],
  },
  {
    id: "rag-eval",
    title: "Is my RAG any good? Measuring it",
    kicker: "check the search and the answer separately",
    color: "green",
    visual: "ragas-meter",
    tier: "must",
    minutes: 5,
    simple: [
      "“It looked fine when I tried it” isn't a test. A RAG system can fail in two places: **retrieval** (wrong passages found) and **generation** (bad answer from good passages). You measure each.",
      "Common checks, popularised by the RAGAS toolkit: **faithfulness** (is every claim supported by the retrieved text?), **answer relevancy** (does it answer the question asked?), **context precision** (are the retrieved passages mostly useful?) and **context recall** (did we retrieve everything needed?).",
      "Build a small **test set** of real questions with known good answers, run it after every change, and watch the numbers. Scores often come from an LLM acting as judge, so spot-check them yourself.",
    ],
    remember: [
      "Two failure points: retrieval and generation. Measure both.",
      "Faithfulness = no made-up claims. Relevancy = actually answers the question.",
      "Context precision = little junk retrieved. Context recall = nothing important missed.",
    ],
    terms: [
      { term: "Faithfulness", def: "Share of the answer's claims that the retrieved passages support." },
      { term: "Context recall", def: "How much of the information needed for the ideal answer was retrieved." },
      { term: "LLM-as-judge", def: "Using an LLM to grade outputs. Fast and scalable, but it can be wrong, so check samples." },
    ],
    deeper: [
      "Low context recall → fix retrieval (chunking, hybrid search, query rewriting). Low faithfulness with good context → fix the prompt or model (stricter grounding).",
      "Keep the test set fixed so you can compare versions fairly, and add every real failure you find to it.",
    ],
    quiz: [
      {
        id: "rag-eval-q1",
        q: "The retrieved passages are perfect, but the answer adds a refund period that appears nowhere in them. Which score drops?",
        options: ["Context recall", "Context precision", "Faithfulness", "Latency"],
        answer: 2,
        why: "The answer makes a claim the context doesn't support: that's a faithfulness failure, even though retrieval was fine.",
      },
    ],
  },

  // ─────────────────────────── GOOD TO KNOW ───────────────────────────
  {
    id: "vector-db",
    title: "Vector databases: finding neighbours fast",
    kicker: "a library sorted by meaning",
    color: "lilac",
    visual: "vector-index",
    tier: "good",
    minutes: 4,
    simple: [
      "A **vector database** stores embeddings and answers one question very quickly: “which stored vectors are closest to this one?”",
      "Checking every vector (**exact** or flat search) is perfectly accurate but slow at millions. **Approximate** indexes like **HNSW** build a map of shortcuts between neighbours and hop through it, checking only a small fraction, and very occasionally miss the true best match.",
      "Popular choices: FAISS (a library), and databases like Chroma, Qdrant or pgvector (Postgres) that also store the text and metadata and let you filter.",
    ],
    remember: [
      "Flat = exact but checks everything. HNSW = fast, checks a few, rarely misses.",
      "Store metadata with vectors so you can filter (date, team, permissions).",
      "Normalise vectors if you use inner product as cosine similarity.",
    ],
    terms: [
      { term: "ANN", def: "Approximate nearest neighbour search: trades a tiny bit of accuracy for big speed." },
      { term: "HNSW", def: "A layered graph of neighbours you hop through to find close vectors quickly." },
      { term: "Metadata filter", def: "Limiting search to vectors whose tags match, like “department = HR”." },
    ],
    quiz: [
      {
        id: "vector-db-q1",
        q: "Your 10,000-vector search is instant with a flat index. Do you need HNSW?",
        options: ["Probably not: flat search is exact and already fast at this size", "Yes, always", "Only on weekends", "Yes, flat search can't do cosine"],
        answer: 0,
        why: "Approximate indexes pay off at large scale. For small collections, exact search is simpler and never misses.",
      },
    ],
  },
  {
    id: "query-rewrite",
    title: "Fixing the question before searching",
    kicker: "users type badly; help them",
    color: "orange",
    visual: "query-rewrite",
    tier: "good",
    minutes: 4,
    simple: [
      "Real questions are short, vague or full of typos (“refnd??”, “and what about for kids”). Searching with them directly often finds nothing useful.",
      "**Query augmentation** uses an LLM to improve the search before it runs: **rewrite** the question clearly (using the chat so far), split it into **several queries** and merge results, take a **step back** to a more general question, or write a **hypothetical answer** (HyDE) and search with that, since answers look more like documents than questions do.",
    ],
    remember: [
      "Rewrite vague or follow-up questions into clear, standalone ones.",
      "Multi-query: several phrasings, merged results = better recall.",
      "HyDE: search with a fake answer, because it resembles real passages.",
    ],
    terms: [
      { term: "HyDE", def: "Hypothetical Document Embeddings: generate a draft answer, embed it, and search with that." },
      { term: "Step-back", def: "Ask a broader question first (the general rule) to retrieve the background needed." },
    ],
    deeper: ["Each rewrite is an extra LLM call: more latency and cost. Use it where the test set shows a real gain."],
    quiz: [
      {
        id: "query-rewrite-q1",
        q: "In a chat, the user's second message is just “and for students?”. What should happen before search?",
        options: ["Search for “and for students?” as is", "Refuse to answer", "Search with an empty query", "Rewrite it using the chat so far into a full question"],
        answer: 3,
        why: "On its own the follow-up is meaningless to a search engine. Rewriting it as a standalone question fixes that.",
      },
    ],
  },
  {
    id: "semantic-cache",
    title: "Semantic caching: don't answer twice",
    kicker: "same question, different words",
    color: "teal",
    visual: "semantic-cache",
    tier: "good",
    minutes: 3,
    simple: [
      "Many users ask the same thing in different words: “how do I reset my password?” and “forgot password, help”. Running the full RAG pipeline each time costs time and money.",
      "A **semantic cache** embeds each new question and checks whether a **very similar** question was answered recently. If the similarity is above a **threshold**, it returns the saved answer instantly.",
      "The threshold is the whole game: too loose and “cancel my order” gets the answer for “cancel my subscription”; too strict and the cache never hits.",
    ],
    remember: [
      "Cache by meaning, not exact text.",
      "Threshold too low = wrong answers served. Too high = no savings.",
      "Expire entries when the underlying facts change.",
    ],
    terms: [
      { term: "Cache hit", def: "A stored answer was reused instead of running the pipeline." },
      { term: "Similarity threshold", def: "How close two questions must be (e.g. cosine ≥ 0.95) to count as the same." },
    ],
    quiz: [
      {
        id: "semantic-cache-q1",
        q: "After lowering the cache threshold, users asking about “pause subscription” get answers about “cancel subscription”. What happened?",
        options: ["The cache is now too strict", "Embeddings stopped working", "The cache is now too loose, matching different questions", "The LLM got smaller"],
        answer: 2,
        why: "A low threshold treats merely related questions as identical, so it serves the wrong saved answer.",
      },
    ],
  },
  {
    id: "context-chunks",
    title: "Chunks that remember where they came from",
    kicker: "“It costs ₹500.” What does?",
    color: "yellow",
    visual: "chunk-context",
    tier: "good",
    minutes: 4,
    simple: [
      "Once cut out, a chunk forgets its surroundings. “It was raised to 18% in 2025” is useless if you don't know “it” means the GST rate on a product from the chunk above.",
      "**Contextual retrieval** fixes this by asking an LLM to write a one-line note for each chunk (“This is from the 2025 tax update, about GST on laptops”) and adding it before embedding. **Late chunking** does something similar inside the embedding model: it reads the whole document first, then splits, so each chunk's vector carries context.",
    ],
    remember: [
      "Chunks lose context: pronouns and missing headings break retrieval.",
      "Contextual retrieval: prepend a short LLM-written context to each chunk.",
      "Prompt caching makes doing that for every chunk much cheaper.",
    ],
    terms: [
      { term: "Contextual retrieval", def: "Adding a short description of where a chunk sits in its document before embedding it." },
      { term: "Late chunking", def: "Embed the full document first, then split the token vectors into chunks, so each keeps context." },
    ],
    quiz: [
      {
        id: "context-chunks-q1",
        q: "Why does the chunk “He resigned in March” rarely come up for “When did the CFO resign?”",
        options: ["It never says who “he” is, so it doesn't look related to the CFO", "It's too long", "March is a stop word", "Vector databases can't store months"],
        answer: 0,
        why: "Without context, the chunk doesn't mention the CFO at all. Adding context before embedding fixes this.",
      },
    ],
  },
  {
    id: "rag-failures",
    ga: ["ga5/rag-gauntlet"],
    title: "How RAG breaks in real life",
    kicker: "and the fix for each",
    color: "red",
    visual: "rag-failures",
    tier: "good",
    minutes: 5,
    simple: [
      "Demo RAG works; production RAG meets messy reality. Common breakages: **exact IDs** missed by embeddings, **negation** ignored (“not refundable” matched as “refundable”), **old documents** outranking new ones, **nothing relevant** found but the model answers anyway, users seeing **documents they're not allowed to**, and the key fact getting **lost in the middle** of a long prompt.",
      "Most fixes are plain engineering, not bigger models: hybrid search, date filters, a relevance cut-off with an honest “I couldn't find this”, **permission filters applied during search**, and fewer, better-ordered passages.",
      "Some systems close the loop: **corrective RAG** grades what it retrieved and searches again (or admits defeat) if it's weak. **GraphRAG** builds a map of entities and links for “big picture” questions that no single chunk answers.",
    ],
    remember: [
      "Filter by permissions inside retrieval, never after the answer is written.",
      "If nothing relevant is retrieved, say so. Don't let the model improvise.",
      "Many failures are retrieval problems wearing an LLM costume.",
    ],
    terms: [
      { term: "Lost in the middle", def: "Models pay most attention to the start and end of long prompts; facts in the middle get missed." },
      { term: "Corrective RAG", def: "Check retrieval quality, then use it, search again, or decline." },
      { term: "GraphRAG", def: "Retrieval over a graph of entities and relationships extracted from the documents." },
    ],
    deeper: [
      "Multimodal RAG embeds images (or whole page screenshots) and text in the same space, so charts and scanned pages can be searched too.",
    ],
    quiz: [
      {
        id: "rag-failures-q1",
        q: "An intern's question retrieves a confidential salary document. Where should the fix go?",
        options: ["Tell the LLM “don't reveal salaries”", "Use a smaller model", "Delete the salary document's embedding only on Mondays", "Filter search results by the user's permissions before anything reaches the prompt"],
        answer: 3,
        why: "If the document reaches the prompt, it can leak. Access control belongs in retrieval, enforced by code.",
      },
    ],
  },
];
