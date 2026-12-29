import { generateEmbedding } from "./embeddings";

const CHROMA_URL = process.env.CHROMA_URL || "http://localhost:8000";
const TENANT = "default_tenant";
const DATABASE = "default_database";

type CollectionName =
  "skills" | "projects" | "profiles" | "certificates" | "workshops";

const COLLECTION_MAP: Record<CollectionName, string> = {
  skills: "student_skills",
  projects: "projects",
  profiles: "student_profiles",
  certificates: "certificates",
  workshops: "workshops",
};

async function chromaFetch(path: string, options: RequestInit = {}) {
  const res = await fetch(`${CHROMA_URL}/api/v2${path}`, {
    signal: AbortSignal.timeout(3500),
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`ChromaDB error (${res.status}): ${text}`);
  }

  if (res.status === 204) return null;
  return res.json();
}

async function getOrCreateCollectionId(name: string): Promise<string> {
  try {
    const collections = (await chromaFetch(
      `/tenants/${TENANT}/databases/${DATABASE}/collections`,
    )) as { id: string; name: string }[];

    const existing = collections?.find((c) => c.name === name);
    if (existing) return existing.id;
  } catch {
    // Collection list may fail on first run
  }

  const created = (await chromaFetch(
    `/tenants/${TENANT}/databases/${DATABASE}/collections`,
    {
      method: "POST",
      body: JSON.stringify({
        name,
        metadata: { "hnsw:space": "cosine" },
      }),
    },
  )) as { id: string };

  return created.id;
}

export interface ChromaDocument {
  id: string;
  text: string;
  metadata: Record<string, string | number | boolean>;
}

export interface SearchResult {
  id: string;
  text: string;
  metadata: Record<string, string | number | boolean>;
  distance: number;
  score: number;
}

export async function upsertDocuments(
  collectionName: CollectionName,
  docs: ChromaDocument[],
) {
  if (docs.length === 0) return;

  const collectionId = await getOrCreateCollectionId(
    COLLECTION_MAP[collectionName],
  );
  const embeddings = docs.map((d) => generateEmbedding(d.text));

  await chromaFetch(
    `/tenants/${TENANT}/databases/${DATABASE}/collections/${collectionId}/upsert`,
    {
      method: "POST",
      body: JSON.stringify({
        ids: docs.map((d) => d.id),
        embeddings,
        documents: docs.map((d) => d.text),
        metadatas: docs.map((d) => d.metadata),
      }),
    },
  );
}

export async function deleteDocument(
  collectionName: CollectionName,
  id: string,
) {
  const collectionId = await getOrCreateCollectionId(
    COLLECTION_MAP[collectionName],
  );
  await chromaFetch(
    `/tenants/${TENANT}/databases/${DATABASE}/collections/${collectionId}/delete`,
    {
      method: "POST",
      body: JSON.stringify({ ids: [id] }),
    },
  );
}

export async function semanticSearch(
  collectionName: CollectionName,
  query: string,
  nResults = 10,
  where?: Record<string, string | number | boolean>,
): Promise<SearchResult[]> {
  try {
    const collectionId = await getOrCreateCollectionId(
      COLLECTION_MAP[collectionName],
    );
    const queryEmbedding = generateEmbedding(query);

    const results = (await chromaFetch(
      `/tenants/${TENANT}/databases/${DATABASE}/collections/${collectionId}/query`,
      {
        method: "POST",
        body: JSON.stringify({
          query_embeddings: [queryEmbedding],
          n_results: nResults,
          where,
        }),
      },
    )) as {
      ids: string[][];
      documents: string[][];
      metadatas: Record<string, string | number | boolean>[][];
      distances: number[][];
    };

    const items: SearchResult[] = [];
    const ids = results.ids?.[0] || [];
    const documents = results.documents?.[0] || [];
    const metadatas = results.metadatas?.[0] || [];
    const distances = results.distances?.[0] || [];

    for (let i = 0; i < ids.length; i++) {
      items.push({
        id: ids[i],
        text: documents[i] || "",
        metadata: metadatas[i] || {},
        distance: distances[i] ?? 1,
        score: 1 - (distances[i] ?? 1),
      });
    }

    return items;
  } catch (error) {
    console.error(`ChromaDB search error (${collectionName}):`, error);
    return [];
  }
}

export async function multiCollectionSearch(
  query: string,
  nResults = 10,
): Promise<{
  skills: SearchResult[];
  projects: SearchResult[];
  profiles: SearchResult[];
  certificates: SearchResult[];
  workshops: SearchResult[];
}> {
  const [skills, projects, profiles, certificates, workshops] =
    await Promise.all([
      semanticSearch("skills", query, nResults),
      semanticSearch("projects", query, nResults),
      semanticSearch("profiles", query, nResults),
      semanticSearch("certificates", query, nResults),
      semanticSearch("workshops", query, nResults),
    ]);

  return { skills, projects, profiles, certificates, workshops };
}
