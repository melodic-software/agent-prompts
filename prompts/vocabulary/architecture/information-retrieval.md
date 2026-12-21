# Information Retrieval

## Indexing and Text Analysis

- Inverted index
- Posting lists and skip pointers
- Forward index
- Term dictionary
- Tokenization
- Case folding and Unicode normalization
- Stop-word tradeoffs
- Stemming vs. lemmatization
- N-grams and edge n-grams
- Phonetic encoding
- Synonym expansion (index-time vs. query-time)
- Compound word splitting
- Positional / phrase indexes
- Columnar field storage

## Lexical Retrieval and Scoring

- Boolean retrieval
- Vector space model
- TF-IDF
- BM25 / BM25F (term saturation `k1`, length normalization `b`)
- Phrase proximity and slop
- Field boosting
- Fuzzy / edit-distance matching (Levenshtein automata)
- Prefix and wildcard query cost
- Query rewriting and spell correction
- Faceted filtering and aggregations
- Pre-filtering vs. post-filtering

## Dense Vector and Hybrid Retrieval

- Dense vector embeddings
- Bi-encoder vs. cross-encoder
- Late interaction (multi-vector)
- Similarity metrics (cosine, dot product, Euclidean / L2)
- Exact k-NN vs. Approximate Nearest Neighbor (ANN)
- Hierarchical Navigable Small World (HNSW)
- Inverted File Index (IVF)
- Product Quantization (PQ), Scalar Quantization (SQ), binary quantization
- Hybrid lexical and dense retrieval
- Reciprocal Rank Fusion (RRF)
- Linear score normalization
- Multi-stage retrieval and learning-to-rank (LTR) reranking
- Filtered ANN recall degradation

## Relevance Evaluation and Operations

- Binary and graded relevance judgments
- Precision@k and Recall@k
- Mean Reciprocal Rank (MRR)
- Mean Average Precision (MAP)
- Normalized Discounted Cumulative Gain (NDCG)
- Zero-result rate
- Query latency vs. recall tradeoff
- Offline evaluation vs. online interleaving
- Index-alias blue-green reindexing
- Near-real-time (NRT) refresh intervals
