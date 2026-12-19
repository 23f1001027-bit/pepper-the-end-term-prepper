import type { PracticeQuestion } from "../types";

/**
 * Week 4 practice — AI-generated for self-practice, NOT official.
 * Warm-up: easy recall of the basics. Exam-style: short scenarios (reasoning over memorising).
 * MCQ = one answer; MSQ = all correct options.
 */
export const practice: PracticeQuestion[] = [
  // ───────────────────────────── Warm-up ─────────────────────────────
  {
    id: "w01", type: "mcq", section: "warm-up", marks: 1, topic: "RAG", concepts: ["rag"],
    stem: ["In RAG, what happens **before** the model writes its answer?"],
    options: [
      { id: "A", text: "The model is retrained on your documents" },
      { id: "B", text: "Relevant passages are searched for and added to the prompt" },
      { id: "C", text: "The question is translated into SQL" },
      { id: "D", text: "The answer is copied from a cache every time" },
    ],
    answer: ["B"],
    explanation: ["RAG = retrieve relevant passages, put them in the prompt, then generate. No retraining is involved."],
  },
  {
    id: "w02", type: "mcq", section: "warm-up", marks: 1, topic: "Chunking", concepts: ["chunking"],
    stem: ["Why add **overlap** between chunks?"],
    options: [
      { id: "A", text: "To make the database bigger on purpose" },
      { id: "B", text: "To hide text from users" },
      { id: "C", text: "To make embeddings faster" },
      { id: "D", text: "So an idea near a cut still appears whole in at least one chunk" },
    ],
    answer: ["D"],
    explanation: ["Overlap repeats a little text across boundaries, so a sentence cut at the edge of one chunk is complete in the next."],
  },
  {
    id: "w03", type: "mcq", section: "warm-up", marks: 1, topic: "Hybrid search", concepts: ["hybrid"],
    stem: ["Which search is best at matching an exact error code like `ERR_7731`?"],
    options: [
      { id: "A", text: "Keyword search such as BM25" },
      { id: "B", text: "Embedding search alone" },
      { id: "C", text: "Asking the LLM to guess" },
      { id: "D", text: "Random sampling" },
    ],
    answer: ["A"],
    explanation: ["Keyword search matches exact tokens. Embeddings capture meaning, so near-identical codes can look the same to them."],
  },
  {
    id: "w04", type: "mcq", section: "warm-up", marks: 1, topic: "Reranking", concepts: ["reranking"],
    stem: ["What does a reranker do?"],
    options: [
      { id: "A", text: "Writes the final answer" },
      { id: "B", text: "Splits documents into chunks" },
      { id: "C", text: "Re-orders a shortlist of retrieved passages by how relevant they really are" },
      { id: "D", text: "Stores vectors on disk" },
    ],
    answer: ["C"],
    explanation: ["A reranker is a second, more careful pass over the top candidates from the first search."],
  },
  {
    id: "w05", type: "mcq", section: "warm-up", marks: 1, topic: "Evaluation", concepts: ["rag-eval"],
    stem: ["**Faithfulness** in RAG evaluation checks whether…"],
    options: [
      { id: "A", text: "Every claim in the answer is supported by the retrieved passages" },
      { id: "B", text: "The answer is long enough" },
      { id: "C", text: "The user said thank you" },
      { id: "D", text: "The search was fast" },
    ],
    answer: ["A"],
    explanation: ["Faithfulness measures how much of the answer is backed by the context. Made-up claims lower it."],
  },
  {
    id: "w06", type: "mcq", section: "warm-up", marks: 1, topic: "Vector databases", concepts: ["vector-db"],
    stem: ["What is the main job of a vector database?"],
    options: [
      { id: "A", text: "Run Python code" },
      { id: "B", text: "Generate embeddings from images" },
      { id: "C", text: "Host websites" },
      { id: "D", text: "Quickly find stored vectors closest to a query vector" },
    ],
    answer: ["D"],
    explanation: ["It stores embeddings (often with text and metadata) and answers nearest-neighbour queries fast."],
  },

  // ───────────────────────────── Exam-style ─────────────────────────────
  {
    id: "e01", type: "mcq", section: "exam", marks: 1, topic: "Grounding", concepts: ["rag", "rag-failures"],
    stem: [
      "A policy bot is asked about a scheme that isn't in any document. Retrieval returns only weakly related passages, and the bot confidently describes eligibility rules.",
      "What's the best fix?",
    ],
    options: [
      { id: "A", text: "Raise the temperature so it explores more" },
      { id: "B", text: "Retrieve more passages, even weak ones" },
      { id: "C", text: "Apply a relevance cut-off and have the bot say it couldn't find this in the documents" },
      { id: "D", text: "Remove the system prompt" },
    ],
    answer: ["C"],
    explanation: ["When nothing relevant is found, an honest “not in my sources” beats a fluent guess. A relevance threshold plus an allowed “I don't know” does that."],
  },
  {
    id: "e02", type: "mcq", section: "exam", marks: 1, topic: "Chunking", concepts: ["chunking", "context-chunks"],
    stem: [
      "A chunk reads: “This limit was raised to ₹2 lakh last year.” Queries about the UPI transaction limit never retrieve it.",
      "What's the most likely cause?",
    ],
    options: [
      { id: "A", text: "The chunk is too long" },
      { id: "B", text: "The chunk never says what “this limit” is, so it doesn't look related" },
      { id: "C", text: "Numbers can't be embedded" },
      { id: "D", text: "The query used lowercase letters" },
    ],
    answer: ["B"],
    explanation: ["Cut away from its heading, the chunk lost the words “UPI transaction limit”. Contextual retrieval or header-based chunking would keep them."],
  },
  {
    id: "e03", type: "msq", section: "exam", marks: 2, topic: "Hybrid search", concepts: ["hybrid"],
    stem: ["Which statements about hybrid search with Reciprocal Rank Fusion are true? (Select all that apply.)"],
    options: [
      { id: "A", text: "It merges a keyword ranking and an embedding ranking" },
      { id: "B", text: "It needs cosine scores and BM25 scores on the same scale" },
      { id: "C", text: "A document ranked near the top of either list tends to rise in the fused list" },
      { id: "D", text: "It only works for English" },
      { id: "E", text: "It uses each document's rank position in each list" },
    ],
    answer: ["A", "C", "E"],
    explanation: [
      "RRF merges two rankings (A) using only rank positions (E), so strong showings in either list rise (C).",
      "Because it uses ranks, the raw scores never need comparing (B is wrong), and nothing about it is English-only (D).",
    ],
  },
  {
    id: "e04", type: "mcq", section: "exam", marks: 1, topic: "Reranking", concepts: ["reranking"],
    stem: [
      "Your retriever finds the right passage in its top 30 almost every time, but it's often ranked 12th, and you only send the top 3 to the LLM.",
      "What should you add?",
    ],
    options: [
      { id: "A", text: "Smaller chunks only" },
      { id: "B", text: "A bigger LLM" },
      { id: "C", text: "A semantic cache" },
      { id: "D", text: "A reranker over the top 30 before picking the top 3" },
    ],
    answer: ["D"],
    explanation: ["Recall is fine (it's in the top 30); precision at the top is the problem. That's exactly what a reranker fixes."],
  },
  {
    id: "e05", type: "mcq", section: "exam", marks: 1, topic: "Security", concepts: ["rag-failures"],
    stem: [
      "A company RAG assistant serves all employees from one shared index that includes HR files.",
      "How should access to HR files be controlled?",
    ],
    options: [
      { id: "A", text: "Filter retrieval by each user's permissions so restricted chunks never reach the prompt" },
      { id: "B", text: "Ask the model politely not to reveal HR details" },
      { id: "C", text: "Trust users not to ask about HR" },
      { id: "D", text: "Hide HR answers after they're generated, if they look sensitive" },
    ],
    answer: ["A"],
    explanation: ["Permissions must be enforced in code at retrieval time. Prompts can be bypassed, and filtering after generation is too late and unreliable."],
  },
  {
    id: "e06", type: "mcq", section: "exam", marks: 1, topic: "Evaluation", concepts: ["rag-eval"],
    stem: [
      "Your RAG test shows **high faithfulness** but **low context recall**.",
      "What does that suggest?",
    ],
    options: [
      { id: "A", text: "The model is inventing facts" },
      { id: "B", text: "Everything is fine" },
      { id: "C", text: "Answers stick to what was retrieved, but retrieval is missing needed information" },
      { id: "D", text: "The answers are too long" },
    ],
    answer: ["C"],
    explanation: ["Faithful answers + poor recall = the model behaves, but search isn't finding everything. Work on retrieval (chunking, hybrid search, query rewriting)."],
  },
  {
    id: "e07", type: "msq", section: "exam", marks: 2, topic: "Production RAG", concepts: ["rag-failures", "hybrid", "vector-db"],
    stem: ["A support bot keeps quoting the 2023 refund policy, which was replaced in 2025. Which changes help? (Select all that apply.)"],
    options: [
      { id: "A", text: "Store a date with each chunk and prefer or filter to the current version" },
      { id: "B", text: "Remove or mark old policy chunks as superseded when the new one is added" },
      { id: "C", text: "Raise the temperature" },
      { id: "D", text: "Show the policy's date in the citation so users can see it" },
      { id: "E", text: "Use a longer system prompt about being helpful" },
    ],
    answer: ["A", "B", "D"],
    explanation: [
      "Metadata filtering (A), keeping the index clean (B) and visible dates (D) all tackle stale answers.",
      "Temperature (C) and generic prompts (E) don't change which document is retrieved.",
    ],
  },
  {
    id: "e08", type: "mcq", section: "exam", marks: 1, topic: "Semantic cache", concepts: ["semantic-cache"],
    stem: [
      "A banking bot adds a semantic cache with a similarity threshold of 0.75. Soon “How do I **block** my card?” gets the saved answer for “How do I **unblock** my card?”.",
      "What should you do?",
    ],
    options: [
      { id: "A", text: "Lower the threshold to 0.5" },
      { id: "B", text: "Raise the threshold, and test cache hits on near-opposite questions" },
      { id: "C", text: "Cache answers forever" },
      { id: "D", text: "Remove retrieval entirely" },
    ],
    answer: ["B"],
    explanation: ["A loose threshold lumps together questions that look alike but mean opposite things. Tighten it and test with tricky pairs."],
  },
  {
    id: "e09", type: "mcq", section: "exam", marks: 1, topic: "Query augmentation", concepts: ["query-rewrite"],
    stem: [
      "Users of a recipe bot type things like “that one w/o eggs pls”, and retrieval returns random recipes.",
      "Which technique fits best?",
    ],
    options: [
      { id: "A", text: "A bigger vector database" },
      { id: "B", text: "Removing chunk overlap" },
      { id: "C", text: "Rewriting the query with an LLM, using the chat so far, into a clear standalone search" },
      { id: "D", text: "Turning off citations" },
    ],
    answer: ["C"],
    explanation: ["The query depends on earlier messages and is full of shorthand. Rewriting it into “eggless version of the chocolate cake recipe” makes search work."],
  },
  {
    id: "e10", type: "msq", section: "exam", marks: 2, topic: "RAG design", concepts: ["rag", "reranking", "vector-db"],
    stem: ["Which statements about a RAG pipeline are true? (Select all that apply.)"],
    options: [
      { id: "A", text: "Approximate indexes like HNSW trade a little accuracy for a lot of speed" },
      { id: "B", text: "If retrieval misses the right passage, a better prompt alone will fix the answer" },
      { id: "C", text: "Citations should be checked against the actual retrieved text" },
      { id: "D", text: "Stuffing 50 passages into the prompt is always better than 5 good ones" },
      { id: "E", text: "Queries and documents must be embedded with the same model" },
    ],
    answer: ["A", "C", "E"],
    explanation: [
      "ANN speed trade-off (A), verified citations (C) and one embedding model for both sides (E) are all true.",
      "No prompt can recover a passage that never arrived (B), and too many passages add cost and bury the key fact (D).",
    ],
  },
];
