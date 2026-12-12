import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const { version: appVersion } = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8')
) as { version: string };

/** Avoid reporting a parent repository's commit for an unpacked source archive. */
const resolveCommit = (): string => {
  const vercelSha = process.env.VERCEL_GIT_COMMIT_SHA;
  if (vercelSha) return vercelSha.slice(0, 7);
  if (!existsSync(new URL('../.git', import.meta.url))) return 'unknown';
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      cwd: new URL('..', import.meta.url),
      encoding: 'utf8',
    }).trim();
  } catch {
    return 'unknown';
  }
};

export const buildInfo = (mode: string) => ({
  __APP_VERSION__: JSON.stringify(mode === 'test' ? '0.0.0-test' : appVersion),
  __APP_COMMIT__: JSON.stringify(mode === 'test' ? 'testcommit' : resolveCommit()),
  __APP_BUILD_TIME__: JSON.stringify(
    mode === 'test' ? '1970-01-01T00:00:00.000Z' : new Date().toISOString(),
  ),
});
