import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath, URL } from 'node:url';
import process from 'node:process';

const assistantName = /(?<![a-z0-9])(?:claude(?:code)?|anthropics?|codex|openai|(?:chat)?gpt(?:\d+o?)?|copilot|gemini|cursoragent|windsurf|devin(?=\[bot\]))(?![a-z0-9])/i;
const assistant = (text) => assistantName.test(text) || /\b(?:cursor|ai assistant)\b/i.test(text);
const marker = /\b(?:claude-projects-attribution|(?:claude|codex|chatgpt)-session(?:-url)?\s*:)/i;
const session = /\b(?:claude\.ai\/(?:code|chat|share)\/|chatgpt\.com\/(?:codex\/(?:tasks?|s)|c|share)\/)/i;
const trailer = /^\s*(?:co-?authored-by|authored-by|signed-off-by|reviewed-by|assisted-by|generated-by|ai-attribution)\s*:/i;
const byline = /\b(?:generated|created|written|built|made|implemented|powered|assisted|authored|developed|edited)\s+(?:by|with|using|via)\s+/gi;

const namesAssistant = (credit) => {
  const name = credit.trimStart().replace(/^(?:the )?(?:help|assistance) (?:of|from) /i, '');
  return /^(?:an? )?ai\b/i.test(name) || assistant(name.split(/\s+/, 3).join(' '));
};

const hasCredit = (line) => {
  if (marker.test(line) || session.test(line)) return true;
  const plain = line.replace(/[*_~\x60[\]]/g, ' ');
  if (trailer.test(plain) && (assistant(plain) || /:\s*ai\b/i.test(plain))) return true;
  return plain.split(byline).slice(1).some(namesAssistant);
};

const providerDomains = [
  'claude.ai', 'claude.com', 'claude.site', 'claudeusercontent.com', 'anthropic.com',
  'chatgpt.com', 'chat.com', 'gpt.com', 'openai.com', 'oaiusercontent.com', 'oaistatic.com',
];

// Read destinations directly from the source, including Markdown and hidden comments.
const links = /(?:https?:)?\/\/[^\s<>"'\x60()[\]]+|(?<![a-z0-9@.-])(?:[a-z0-9-]+\.)+[a-z]{2,}(?![a-z0-9-]|\.[a-z0-9-])/gi;
const hasAssistantLink = (text) => {
  for (const [match] of text.matchAll(links)) {
    const target = match.replace(/[.,!;:_*~]+$/, '');
    const url = URL.parse(target.startsWith('//') ? 'https:' + target : target);
    const host = (url?.hostname ?? target).toLowerCase().replace(/\.$/, '');
    if (providerDomains.some((domain) => host === domain || host.endsWith('.' + domain))) return true;
  }
  return false;
};

const settingsPath = /(?<![\w.-])(?:\.(?:claude|gemini)\/settings(?:\.local)?\.json|\.codex\/config\.toml|\.github\/copilot-instructions\.md)(?![\w/-]|\.\w)/g;
const genericReference = /(?<!\.)\bai\b|\b(?:artificial intelligence|llms?)\b/i;
const normalise = (value) => value.normalize('NFKC').replace(/[\u200b-\u200d\ufeff]/gu, '').replace(/\r\n/g, '\n');

// Only the repository's exact agent instructions may use the generic term in a PR.
const instructions = normalise(readFileSync(new URL('../.github/PULL_REQUEST_TEMPLATE.md', import.meta.url), 'utf8'))
  .match(/<!--(?: AI agents:|\nAGENTS \/ AI ASSISTANTS)[\s\S]*?-->/g) ?? [];

const hasReference = (text, description) => {
  if (assistantName.test(text.replace(settingsPath, ''))) return true;
  const prose = description ? instructions.reduce((rest, block) => rest.replace(block, ''), text) : text;
  return genericReference.test(prose);
};

const checkText = (location, text, kind = 'text') => {
  if (typeof text !== 'string') throw new Error('Missing ' + location + '.');
  const normal = normalise(text);
  if (kind !== 'identity' && hasAssistantLink(normal)) {
    throw new Error('Remove the Claude or GPT link from ' + location + '.');
  }
  if (kind !== 'identity' && hasReference(normal, kind === 'description')) {
    throw new Error('Remove the assistant reference from ' + location + '.');
  }
  if (kind === 'identity' ? assistant(normal) : normal.split('\n').some(hasCredit)) {
    throw new Error('Remove AI attribution from ' + location + ' and rerun the check.');
  }
};

const validSha = (value) => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const readHistory = (range) => execFileSync('git', [
  'log', '-z', '--no-show-signature', '--format=%H%x00%an <%ae>%x00%cn <%ce>%x00%B', range, '--',
], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });

const checkHistory = (history, head) => {
  // NUL separators keep multiline commit messages and identity fields independent.
  const fields = history.split('\0');
  if (fields.pop() !== '' || fields.length % 4 !== 0 || fields[0] !== head) {
    throw new Error('Incomplete commit history.');
  }
  for (let i = 0; i < fields.length; i += 4) {
    if (!validSha(fields[i])) throw new Error('Invalid commit history.');
    const location = 'commit ' + fields[i].slice(0, 12);
    checkText(location + ' author', fields[i + 1], 'identity');
    checkText(location + ' committer', fields[i + 2], 'identity');
    checkText(location + ' message', fields[i + 3]);
  }
};

export const checkPullRequest = (pr, comments, log = readHistory) => {
  if (!validSha(pr.base.sha) || !validSha(pr.head.sha)) throw new Error('Invalid commit range.');
  if (!Number.isSafeInteger(pr.user.id)) throw new Error('Missing PR author.');
  checkText('the PR author', pr.user.login, 'identity');
  checkText('the PR title', pr.title);
  checkText('the PR description', pr.body === null ? '' : pr.body, 'description');
  for (const comment of comments) {
    if (comment.user?.id === pr.user.id) checkText('your review comment', comment.body);
  }
  checkHistory(log(pr.base.sha + '..' + pr.head.sha), pr.head.sha);
};

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'));
  const comments = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  if (!Array.isArray(comments)) throw new Error('Invalid review comments.');
  checkPullRequest(event.pull_request, comments);
}
