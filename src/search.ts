export function getGitLabInstance(value?: string | null): string {
  try {
    const url = new URL(value || 'https://gitlab.com');
    const localHttp = url.protocol === 'http:' && (url.hostname === 'localhost' || /^127(?:\.\d{1,3}){3}$/.test(url.hostname));
    if ((url.protocol !== 'https:' && !localHttp) || url.username || url.password) return 'https://gitlab.com';
    return url.origin;
  } catch {
    return 'https://gitlab.com';
  }
}

export function buildSearchUrl(query: string, instance?: string): string {
  const base = getGitLabInstance(instance);
  return `${base === 'https://gitlab.com' && !instance ? 'https://duckduckgo.com/?q=' : `${base}/search?search=`}${encodeURIComponent(query)}`;
}

export function fuzzyHistory(query: string, entries: readonly string[], limit = 8): string[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return entries.slice(0, limit);
  const candidates = entries.map((value, index) => {
    const candidate = value.toLowerCase();
    const match = candidate.match(/^[a-z0-9]+/);
    const firstToken = match?.[0] ?? candidate;
    let score = candidate === needle ? 100 : firstToken === needle ? 90 : firstToken.startsWith(needle) ? 80 : candidate.includes(needle) ? 60 : 0;
    if (!score) {
      let pos = 0;
      for (const char of needle) {
        pos = candidate.indexOf(char, pos);
        if (pos < 0) { score = 0; break; }
        score++;
        pos++;
      }
      if (score !== needle.length) score = 0;
    }
    return { value, index, score };
  }).filter(item => item.score > 0);
  candidates.sort((a, b) => b.score - a.score || a.index - b.index);
  return candidates.slice(0, Math.max(0, limit)).map(item => item.value);
}
