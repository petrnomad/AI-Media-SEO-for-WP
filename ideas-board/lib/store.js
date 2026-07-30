import { list, put } from '@vercel/blob';

const IDEAS_PREFIX = 'ideas/';
const SIGNUPS_PREFIX = 'signups/';

export const hasBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
export const storageMode = hasBlob ? 'blob' : 'memory';

// Fallback pro běh bez připojeného Blob storu (lokální dev, náhled bez tokenu).
// Data žijí jen v paměti jedné instance – po restartu zmizí.
const mem =
  globalThis.__napadyMem ??
  (globalThis.__napadyMem = { ideas: [], signups: [] });

function newId() {
  return crypto.randomUUID();
}

async function listAll(prefix) {
  const blobs = [];
  let cursor;
  do {
    const res = await list({ prefix, cursor, limit: 1000 });
    blobs.push(...res.blobs);
    cursor = res.cursor;
  } while (cursor);

  // Blob se po vytvoření už nikdy nepřepisuje, takže se dá cachovat natvrdo.
  const items = await Promise.all(
    blobs.map(async (b) => {
      try {
        const res = await fetch(b.url, { cache: 'force-cache' });
        if (!res.ok) return null;
        return await res.json();
      } catch {
        return null;
      }
    })
  );

  return items.filter(Boolean);
}

async function writeOne(prefix, record) {
  await put(`${prefix}${record.id}.json`, JSON.stringify(record), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
    cacheControlMaxAge: 31536000,
  });
}

export async function getIdeas() {
  const ideas = hasBlob ? await listAll(IDEAS_PREFIX) : [...mem.ideas];
  return ideas.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getIdea(id) {
  const ideas = await getIdeas();
  return ideas.find((i) => i.id === id) ?? null;
}

export async function getSignups() {
  const signups = hasBlob ? await listAll(SIGNUPS_PREFIX) : [...mem.signups];
  return signups.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function getSignupCounts() {
  const counts = new Map();
  for (const s of await getSignups()) {
    counts.set(s.ideaId, (counts.get(s.ideaId) ?? 0) + 1);
  }
  return counts;
}

export async function getSignupsFor(ideaId) {
  return (await getSignups()).filter((s) => s.ideaId === ideaId);
}

export async function addIdea({ title, body, author }) {
  const idea = {
    id: newId(),
    title,
    body,
    author,
    createdAt: new Date().toISOString(),
  };
  if (hasBlob) {
    await writeOne(IDEAS_PREFIX, idea);
  } else {
    mem.ideas.push(idea);
  }
  return idea;
}

export async function addSignup({ ideaId, name, contact, note }) {
  const signup = {
    id: newId(),
    ideaId,
    name,
    contact,
    note,
    createdAt: new Date().toISOString(),
  };
  if (hasBlob) {
    await writeOne(SIGNUPS_PREFIX, signup);
  } else {
    mem.signups.push(signup);
  }
  return signup;
}
