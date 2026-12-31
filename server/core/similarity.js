const STOP = new Set('a an and are as at be but by for from has have i in is it its my not of on or so that the then this to was when with'.split(' '));

export function tokens(text) {
  return new Set(
    String(text).toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w)),
  );
}

// Jaccard overlap: shared words / all words, from 0 to 1
export function score(a, b) {
  const x = tokens(a);
  const y = tokens(b);
  const shared = [...x].filter((w) => y.has(w));
  const total = x.size + y.size - shared.length;
  return { value: total ? shared.length / total : 0, shared };
}

export function findSimilar(issue, past, { similar = 0.2, duplicate = 0.6, limit = 5 } = {}) {
  const text = (i) => `${i.title} ${i.description}`;
  return past
    .map((p) => ({ p, ...score(text(issue), text(p)) }))
    .filter((m) => m.value >= similar)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
    .map(({ p, value, shared }) => ({
      id: String(p._id),
      title: p.title,
      score: Number(value.toFixed(2)),
      matchedWords: shared,
      possibleDuplicate: value >= duplicate,
      status: p.status,
      solution: p.solution || null,
    }));
}
