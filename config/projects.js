import { Network, ScanText, ShieldCheck } from "lucide-react";
import { site } from "./site.js";

export const projects = [
  {
    slug: "docmind-ai",
    name: "DocMind AI",
    topic: "AI & RAG",
    Icon: ScanText,
    description:
      "A full-stack AI-powered document assistant that allows users to upload PDFs, ask contextual questions and receive streamed answers grounded in document content.",
    stack: ["Java", "Spring Boot", "Spring AI", "React", "PostgreSQL", "pgvector", "AWS"],
    features: [
      "RAG pipeline using Gemini embeddings and hybrid vector and keyword search.",
      "PDF text extraction, Tesseract OCR and persistent asynchronous document processing.",
      "Real-time response streaming, conversation memory and page-level citations.",
      "Groq and Gemini integration with automatic provider fallback before streaming.",
      "Anonymous workspaces, document isolation, rate limiting and automatic retention cleanup.",
    ],
    articleTag: "rag",
    githubUrl: site.githubUrl + "/DocMind-ai",
    liveUrl: site.docMindLiveUrl,
  },
  {
    slug: "distributed-order-processing-system",
    name: "Distributed Order Processing System",
    topic: "Microservices",
    Icon: Network,
    description:
      "An event-driven order processing system consisting of Order, Product and Payment microservices that communicate asynchronously through Apache Kafka, focusing on reliable event delivery and distributed data consistency.",
    stack: ["Java", "Spring Boot", "Apache Kafka", "PostgreSQL", "Docker", "Microservices"],
    features: [
      "Asynchronous communication between Order, Product and Payment services using Apache Kafka.",
      "Idempotent Kafka consumers and atomic inventory updates to prevent duplicate processing and overselling.",
      "Saga Pattern with compensating transactions to maintain eventual consistency.",
      "Transactional Outbox Pattern with retries and dead-event handling.",
      "Correlation ID-based request tracing across microservices.",
    ],
    articleTag: "kafka",
    githubUrl: site.githubUrl + "/Distributed-Order-Processing-System",
  },
  {
    slug: "advanced-authentication-system",
    name: "Advanced Authentication System",
    topic: "Authentication & Security",
    Icon: ShieldCheck,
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
    githubUrl: site.githubUrl + "/Advanced-Authentication-System",
  },
];
