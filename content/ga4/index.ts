import type { WeekContent } from "../types";
import { concepts } from "./concepts";
import { gaIdeas } from "./ga-ideas";
import { gaPractice } from "./ga-practice";
import { gaQuestions } from "./ga-questions";
import { practice } from "./practice";
import { lenses } from "./lens";

const W = "https://tds.s-anand.net/2026-09/week-4";

export const ga4: WeekContent = {
  slug: "ga4",
  intro: [
    "Week 4 is about **RAG**: getting an LLM to answer from *your* documents instead of guessing. You'll see how documents are cut up, searched, ranked, handed to the model and checked.",
    "Start with the five **must-know** ideas. Each one has a picture you can poke. The rest are short extras, including three ideas from the graded assignment and the projects.",
  ],
  outcomes: [
    { title: "Explain RAG in one breath", detail: "Retrieve the right passages, put them in the prompt, answer only from them, with citations." },
    { title: "Pick a chunking strategy", detail: "Balance chunk size, cut on natural boundaries, and use overlap." },
    { title: "Combine keyword and meaning search", detail: "Know when BM25 beats embeddings, and how rank fusion merges them." },
    { title: "Use a reranker well", detail: "Fast first stage for recall, careful second stage for precision." },
    { title: "Measure a RAG system", detail: "Tell retrieval failures from answer failures using faithfulness, relevancy, precision and recall." },
    { title: "Judge fairly and tell one clear story", detail: "Compare two at a time, and make a chart say one thing." },
  ],
  concepts: [...concepts, ...gaIdeas],
  gaQuestions,
  practice: [...practice, ...gaPractice],
  lenses,
  links: [
    {
      group: "Official course pages",
      items: [
        { label: "Vector databases", url: `${W}/vector-databases/` },
        { label: "Chunking strategies", url: `${W}/chunking-strategies/` },
        { label: "Late chunking", url: `${W}/late-chunking/` },
        { label: "Contextual retrieval", url: `${W}/contextual-retrieval/` },
        { label: "Hybrid search", url: `${W}/hybrid-search/` },
        { label: "Reranking", url: `${W}/reranking/` },
        { label: "Query augmentation", url: `${W}/query-augmentation/` },
        { label: "Semantic caching", url: `${W}/semantic-caching/` },
        { label: "Multimodal embeddings", url: `${W}/multimodal-embeddings/` },
        { label: "GraphRAG", url: `${W}/graphrag/` },
        { label: "Corrective RAG", url: `${W}/corrective-rag/` },
        { label: "LLM grounding", url: `${W}/llm-grounding/` },
        { label: "RAGAS evaluation", url: `${W}/ragas-evaluation/` },
        { label: "Production RAG failures", url: `${W}/production-rag-failures/` },
        { label: "GA4 (the graded assignment)", url: "https://exam.sanand.workers.dev/tds-2026-09-ga4" },
      ],
    },
    {
      group: "Gentle extras",
      items: [
        { label: "FAISS wiki", url: "https://github.com/facebookresearch/faiss/wiki", note: "how vector indexes work" },
        { label: "RAGAS docs", url: "https://docs.ragas.io/", note: "the evaluation metrics" },
        { label: "Qdrant: hybrid search", url: "https://qdrant.tech/articles/hybrid-search/", note: "dense + sparse together" },
      ],
    },
  ],
};
