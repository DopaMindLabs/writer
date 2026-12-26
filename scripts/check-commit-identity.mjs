import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const prohibited = /\b(?:claude|codex|anthropic|openai|(?:chat)?gpt\d*|shavi\s+g)\b/i;
const approvedBots = new Map([
  ['dependabot[bot]', 49699333],
  ['github-actions[bot]', 41898282],
]);
const isSha = (value) => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const pageSize = 100;

const validAccount = (account) => {
  if (!account?.login || !Number.isSafeInteger(account.id) || account.id <= 0) return false;
  const login = account.login.toLowerCase();
  if (account.type === 'Bot' || login.endsWith('[bot]')) {
    return approvedBots.get(login) === account.id;
  }
  return account.type === 'User' && !prohibited.test(login);
};

const validIdentity = (person, account, role) => {
  if (!person?.name?.trim() || !person.email || !account) return false;
  if (account.login === 'web-flow') {
    return role === 'committer' && account.id === 19864447 &&
      person.name === 'GitHub' && person.email === 'noreply@github.com';
  }
  if (!validAccount(account) || prohibited.test(person.name)) return false;
  const email = person.email.toLowerCase();
  const address = `${account.login.toLowerCase()}@users.noreply.github.com`;
  return email === address || email === `${account.id}+${address}`;
};

const reject = (sha, role) => {
  throw new Error(
    `${sha.slice(0, 12)} has an invalid ${role}. ` +
    'Use a permitted GitHub account and its noreply address from Settings → Emails.',
  );
};

const checkCoAuthors = (entry, api) => {
  const lines = entry.commit.message.split(/\r?\n/)
    .filter((line) => /^\s*co-authored-by\s*:/i.test(line));
  if (!lines.length) return;
  // GitHub deduplicates authors by email. Validate each original name as well.
  const actors = api.authors(entry.sha);
  for (const line of lines) {
    const match = /^\s*co-authored-by\s*:\s*([^<>]+)<([^<>\s]+)>\s*$/i.exec(line);
    if (!match) reject(entry.sha, 'co-author');
    const [, name, email] = match;
    const user = actors.find((actor) => actor.email?.toLowerCase() === email.toLowerCase())?.user;
    const account = user && { login: user.login, id: user.databaseId, type: 'User' };
    if (!validIdentity({ name, email }, account, 'co-author')) reject(entry.sha, 'co-author');
  }
};

const checkCommit = (entry, api) => {
  for (const role of ['author', 'committer']) {
    if (!validIdentity(entry.commit[role], entry[role], role)) reject(entry.sha, role);
  }
  checkCoAuthors(entry, api);
};

export const checkRange = ({ base, head }, api) => {
  if (!isSha(base) || !isSha(head)) throw new Error('Invalid commit range.');
  const first = api.compare(1);
  const total = first.total_commits;
  if (!Number.isSafeInteger(total) || total < 1) throw new Error('Empty or invalid commit range.');
  const seen = new Set();
  for (let page = 1; page <= Math.ceil(total / pageSize); page++) {
    const result = page === 1 ? first : api.compare(page);
    if (result.total_commits !== total || !result.commits.length) throw new Error('Incomplete comparison.');
    for (const entry of result.commits) {
      if (!isSha(entry.sha) || seen.has(entry.sha)) throw new Error('Incomplete comparison.');
      seen.add(entry.sha);
      checkCommit(entry, api);
    }
  }
  if (seen.size !== total || !seen.has(head)) throw new Error('Incomplete comparison.');
  return total;
};

const authorQuery = `query($owner:String!, $name:String!, $sha:GitObjectID!, $endCursor:String) {
  repository(owner:$owner, name:$name) {
    object(oid:$sha) {
      ... on Commit {
        authors(first:100, after:$endCursor) {
          nodes { email user { login databaseId } }
          pageInfo { hasNextPage endCursor }
        }
      }
    }
  }
}`;

const request = (args) => {
  try {
    return execFileSync('gh', ['api', ...args], {
      encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, timeout: 60_000,
    });
  } catch {
    throw new Error('Could not read commit identities. Check GitHub permissions and API limits.');
  }
};

const github = (repo, base, head) => {
  const [owner, name] = repo.split('/');
  const path = `repos/${repo}/compare/${base}...${head}`;
  return {
    compare: (page) => JSON.parse(request([
      `${path}?per_page=${pageSize}&page=${page}`, '--jq', 'del(.files)',
    ])),
    authors: (sha) => {
      const rows = request([
        'graphql', '--paginate', '-f', `query=${authorQuery}`, '-f', `owner=${owner}`,
        '-f', `name=${name}`, '-f', `sha=${sha}`, '--jq', '.data.repository.object.authors.nodes[] | @json',
      ]);
      return rows.trim().split('\n').map((row) => JSON.parse(row));
    },
  };
};

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const { GITHUB_REPOSITORY: repo, BASE_SHA: base, HEAD_SHA: head } = process.env;
  const count = checkRange({ base, head }, github(repo, base, head));
  console.log(`Checked GitHub identities on ${count} commit(s).`);
}
