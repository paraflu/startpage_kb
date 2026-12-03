const test = require('node:test');
const assert = require('node:assert/strict');
const { buildSearchUrl, getGitLabInstance, fuzzyHistory } = require('../src/search.ts');

test('generic and forced searches resolve to DuckDuckGo', () => {
  assert.equal(buildSearchUrl('hello world'), 'https://duckduckgo.com/?q=hello%20world');
});

test('GitLab instance selection accepts HTTPS and local HTTP, rejects unsafe origins', () => {
  assert.equal(getGitLabInstance('https://gitlab.example.org/path'), 'https://gitlab.example.org');
  assert.equal(getGitLabInstance('http://localhost:8080'), 'http://localhost:8080');
  assert.equal(getGitLabInstance('javascript:alert(1)'), 'https://gitlab.com');
});

test('GitLab search URL uses the configured instance and encodes the query', () => {
  assert.equal(buildSearchUrl('my project', 'https://gitlab.example.org'), 'https://gitlab.example.org/search?search=my%20project');
});

test('history fuzzy matching prioritizes exact, prefix and substring matches', () => {
  assert.deepEqual(fuzzyHistory('git', ['git status', 'visit gitlab', 'git log', 'google']), ['git status', 'git log', 'visit gitlab']);
});

test('history fuzzy matching supports subsequences, empty queries, and result limits', () => {
  assert.deepEqual(fuzzyHistory('gts', ['git status', 'git stash', 'node test']), ['git status', 'git stash']);
  assert.deepEqual(fuzzyHistory('', ['one', 'two']), ['one', 'two']);
  assert.equal(fuzzyHistory('', Array.from({ length: 10 }, (_, i) => String(i))).length, 8);
});

test('source HTML loads the TypeScript entry via Vite and no separate stylesheets', () => {
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '../index.html'), 'utf8');
  assert.match(html, /src=\"\/src\/app\.ts\"/);
  assert.doesNotMatch(html, /dist\/style\.css|dist\/themes\.css/);
});
