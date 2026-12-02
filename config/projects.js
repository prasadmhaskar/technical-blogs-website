export const projects = [
  {
    slug: "advanced-authentication-system",
    name: "Advanced Authentication System",
    topic: "Identity & access",
    description:
      "A Spring Boot system for managing identity across the full lifecycle of a session, from sign-in and verification to token rotation and revocation.",
    stack: ["Java", "Spring Boot", "Spring Security", "Redis", "OAuth2"],
    features: [
      "JWT access and refresh tokens, refresh token rotation, and Redis-backed token management.",
      "Google and GitHub sign-in, multi-factor authentication, and trusted devices.",
      "Risk-based authentication, suspicious login detection, API rate limiting, and audit logging.",
      "Email verification, password reset, and administrative controls.",
    ],
    articleTag: "authentication",
    githubUrl: "",
    liveUrl: "",
  },
  {
    slug: "docmind-ai",
    name: "DocMind AI",
    topic: "Document intelligence",
    description:
      "A document-grounded question-answering application that takes a PDF from ingestion to a streamed answer with page-level source citations.",
    stack: ["Spring Boot", "React", "PostgreSQL", "pgvector", "AWS"],
    features: [
      "PDF text extraction and OCR with asynchronous document processing.",
      "Document chunking, vector embeddings, and hybrid retrieval.",
      "Streaming answers grounded in retrieved passages with page-level citations.",
      "Persistent conversation history and an AWS deployment architecture.",
    ],
    articleTag: "rag",
    githubUrl: "",
    liveUrl: "",
  },
];
