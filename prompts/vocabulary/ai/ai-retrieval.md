# AI Retrieval

## Ingestion and Chunking Craft

- Layout-aware document extraction (OCR, tables, code)
- Semantic chunking and structural boundary integrity
- Preserving headings, code blocks, and tables across chunks
- Fixed-size vs. recursive chunking
- Hierarchical parent-child chunking
- Chunk overlap tuning
- Metadata enrichment (URI, timestamp, section path, ACL scope)
- Contextual retrieval (document-situated chunk prefixes)
- Late chunking
- Multi-representation indexing (summary-to-source mapping)
- Matryoshka representation embeddings (adaptive dimensionality)
- Embedding model version swaps and dual-index re-embedding
- Incremental re-indexing, tombstoning, and staleness invalidation

## Query Transformation and Retrieval Pipelines

- Conversational query reformulation and coreference resolution
- Multi-query decomposition
- Hypothetical Document Embeddings (HyDE)
- Adaptive retrieve-vs.-answer gating
- GraphRAG (knowledge-graph entity and community retrieval)
- Multimodal visual-layout document retrieval
- Pre-retrieval ACL enforcement and RAG tenant permission-leak prevention
- Iterative multi-hop and agentic retrieval
- Context-window packing and near-duplicate deduplication
- Lost-in-the-middle context ordering

## Decoupled Retrieval and Grounding Evaluation

- Groundedness and faithfulness to retrieved evidence
- Answer relevance
- Citation attribution accuracy
- Context precision and context recall
- Context relevance and unanswerable-query abstention
- Separating retrieval misses from synthesis failures
- Evidence provenance and inline citation verification
