import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkRange } from './check-commit-identity.mjs';

const base = 'a'.repeat(40);
const head = 'b'.repeat(40);
const user = { login: 'Ada', id: 123, type: 'User' };
const person = { name: 'Ada Example', email: '123+ada@users.noreply.github.com' };
const web = { login: 'web-flow', id: 19864447, type: 'User' };
const github = { name: 'GitHub', email: 'noreply@github.com' };
const commit = (changes = {}) => ({
  sha: head, author: user, committer: user,
  commit: { author: person, committer: person, message: 'feat: add a page' },
  ...changes,
});
const withMessage = (line) => commit({
  commit: { ...commit().commit, message: 'feat: add a page\n\n' + line },
});
const check = (entry, authors = []) => checkRange({ base, head }, {
  compare: () => ({ total_commits: 1, commits: [entry] }),
  authors: () => authors,
});

test('accepts linked users with either GitHub noreply format, ignoring case', () => {
  check(commit());
  const author = { ...person, email: 'ADA@users.noreply.github.com' };
  check(commit({ commit: { ...commit().commit, author } }));
});

test('allows the two approved bots and the GitHub web committer', () => {
  for (const [login, id] of [['dependabot[bot]', 49699333], ['github-actions[bot]', 41898282]]) {
    const author = { name: login, email: id + '+' + login + '@users.noreply.github.com' };
    check(commit({
      author: { login, id, type: 'Bot' }, committer: web,
      commit: { author, committer: github, message: 'chore: update dependencies' },
    }));
  }
});

test('rejects unlinked accounts and unapproved bots, including lookalikes', () => {
  for (const author of [null, { ...user, type: 'Bot' }, { ...user, type: 'Organization' }]) {
    assert.throws(() => check(commit({ author })), /author/);
  }
  const impostor = { ...user, login: 'dependabot[bot]', type: 'Bot' };
  const author = { name: impostor.login, email: '123+dependabot[bot]@users.noreply.github.com' };
  assert.throws(() => check(commit({ author: impostor, commit: { ...commit().commit, author } })), /author/);
  assert.throws(() => check(commit({ committer: null })), /committer/);
  assert.throws(() => check(commit({ author: web, commit: { ...commit().commit, author: github } })), /author/);
  assert.throws(() => check(commit({ commit: { ...commit().commit, committer: github } })), /committer/);
});

test('rejects personal addresses, incorrect account IDs, wrong handles and deceptive suffixes', () => {
  for (const email of ['private@example.org', '999+ada@users.noreply.github.com',
    'amy@users.noreply.github.com', person.email + '.example.org', '', null]) {
    const author = { ...person, email };
    assert.throws(() => check(commit({ commit: { ...commit().commit, author } })), /author/);
  }
  const committer = { ...person, email: 'private@example.org' };
  assert.throws(() => check(commit({ commit: { ...commit().commit, committer } })),
    (error) => error.message.includes('committer') && !error.message.includes('private'));
});

test('blocks prohibited attribution even when the email belongs to a linked user', () => {
  const linked = [{ email: person.email, user: { login: user.login, databaseId: user.id } }];
  for (const name of ['Claude', 'Shavi G', 'ChatGPT', 'GPT-5', 'Codex', 'OpenAI', 'Anthropic']) {
    const author = { ...person, name };
    assert.throws(() => check(commit({ commit: { ...commit().commit, author } })), /author/);
    const entry = withMessage('Co-authored-by: ' + name + ' <' + person.email + '>');
    assert.throws(() => check(entry, linked), /co-author/);
  }
});

test('requires a linked account and matching address for every co-author', () => {
  const email = '456+lee@users.noreply.github.com';
  const actor = { email, user: { login: 'Lee', databaseId: 456 } };
  const entry = withMessage('Co-Authored-By: Lee <' + email + '>');
  check(entry, [actor]);
  const mixed = withMessage('Co-Authored-By: Lee <' + email + '>\r\nCo-authored-by: Jo <jo@example.org>');
  assert.throws(() => check(mixed, [actor]), /co-author/);
  assert.throws(() => check(entry, []), /co-author/);
  assert.throws(() => check(entry, [{ ...actor, user: null }]), /co-author/);
  assert.throws(() => check(entry, [{ ...actor, user: { login: 'Lee', databaseId: 123 } }]), /co-author/);
  assert.throws(() => check(withMessage('Co-authored-by: Lee <lee@example.org>')), /co-author/);
  assert.throws(() => check(withMessage('Co-authored-by: incomplete')), /co-author/);
  check(withMessage('Signed-off-by: dependabot[bot] <support@github.com>'));
});

test('checks every page, catches earlier bad commits and fails on incomplete comparisons', () => {
  const first = Array.from({ length: 100 }, (_, i) => commit({ sha: i.toString(16).padStart(40, '0') }));
  const run = (pageOne, pageTwo) => checkRange({ base, head }, {
    compare: (page) => ({ total_commits: 101, commits: page === 1 ? pageOne : pageTwo }),
  });
  assert.equal(run(first, [commit()]), 101);
  assert.throws(() => run([{ ...first[0], author: null }, ...first.slice(1)], [commit()]), /author/);
  assert.throws(() => run(first, [commit({ committer: null })]), /committer/);
  assert.throws(() => run(first, []), /incomplete/i);
  assert.throws(() => run(first, [first[0]]), /incomplete/i);
  assert.throws(() => run(first, [commit({ sha: base })]), /incomplete/i);
  assert.throws(() => checkRange({ base: '', head }, {}), /range/i);
});

test('fails closed if GitHub returns no commits or a lookup fails', () => {
  const empty = { compare: () => ({ total_commits: 0, commits: [] }) };
  assert.throws(() => checkRange({ base, head }, empty), /range/i);
  const unavailable = () => { throw new Error('GitHub unavailable'); };
  assert.throws(() => checkRange({ base, head }, { compare: unavailable }), /unavailable/);
  const entry = withMessage('Co-authored-by: Lee <lee@users.noreply.github.com>');
  const compare = () => ({ total_commits: 1, commits: [entry] });
  assert.throws(() => checkRange({ base, head }, { compare, authors: unavailable }), /unavailable/);
});
