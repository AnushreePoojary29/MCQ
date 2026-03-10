// A very basic in-memory vector store for demonstration purposes.
// In production you'd use a proper vector database like Pinecone, Weaviate, or Redis.

const vectors = [];

function addEmbedding(id, embedding, text) {
  vectors.push({ id, embedding, text });
}

function cosineSimilarity(a, b) {
  const dot = a.reduce((sum, ai, i) => sum + ai * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0));
  const magB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0));
  return dot / (magA * magB);
}

function queryEmbedding(queryVec, topK = 5) {
  const scored = vectors.map(v => ({
    ...v,
    score: cosineSimilarity(queryVec, v.embedding),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

module.exports = {
  addEmbedding,
  queryEmbedding,
};
