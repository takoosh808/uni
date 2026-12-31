Purpose: Compare retrieval, abstention, opposing views and bridges.
Requirements: Q45, Q49, Q63, Q199, Q200, Q250, Q253
Interfaces: Node 24 Windows x64 CPU AVX2. Offline run.mjs, bloom.mjs and hybrid.mjs write JSON.
Status: Synthetic pilots including 300 queries and grouped cutoff evaluation including sensitivity.json without disputed control 45. Hosted models, human labels and deployment cutoffs pending.
Verification: Copy .mjs and .txt files to clean temp. Run npm install --ignore-scripts --no-audit --no-fund onnxruntime-node@1.22.0. From https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/resolve/1110a243fdf4706b3f48f1d95db1a4f5529b4d41/ download vocab.txt and onnx/model_quint8_avx2.onnx as model.onnx. Run node run.mjs then node bloom.mjs then node hybrid.mjs then node confidence.mjs. Compare hashes and rankings.
Constraints: Synthetic English, lowercase ASCII WordPiece mean pooling. Exclude hidden records before ranking. No production inference.
