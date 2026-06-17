const EMBEDDING_DIM = 384;

function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

export function generateEmbedding(text: string): number[] {
  const vec = new Array(EMBEDDING_DIM).fill(0);
  const normalized = text.toLowerCase().trim();
  const words = normalized.split(/\W+/).filter((w) => w.length > 1);

  for (const word of words) {
    const wordHash = hashString(word);
    for (let i = 0; i < word.length; i++) {
      const idx = (wordHash + word.charCodeAt(i) * (i + 1)) % EMBEDDING_DIM;
      vec[idx] += 1.0 / Math.sqrt(word.length);
    }
    for (let n = 0; n < word.length - 2; n++) {
      const trigram = word.slice(n, n + 3);
      const idx = hashString(trigram) % EMBEDDING_DIM;
      vec[idx] += 0.5;
    }
  }

  const bigrams = normalized.match(/\b\w+\s+\w+\b/g) || [];
  for (const bigram of bigrams) {
    const idx = hashString(bigram) % EMBEDDING_DIM;
    vec[idx] += 0.8;
  }

  const magnitude = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0)) || 1;
  return vec.map((v) => v / magnitude);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let magA = 0;
  let magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dot / denom;
}
