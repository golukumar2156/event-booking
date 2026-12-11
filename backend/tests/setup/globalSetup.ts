import { execSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

/**
 * Rebuilds the throwaway SQLite test database from the Prisma schema once per run.
 * The file is deleted and re-pushed rather than using `--force-reset`, which Prisma
 * refuses to run non-interactively from automated agents.
 */
export default function globalSetup(): void {
  const root = path.resolve(__dirname, '../..');
  const { parsed } = dotenv.config({ path: path.join(root, '.env.test'), quiet: true });
  const dbFile = parsed?.DATABASE_URL?.replace(/^file:/, '') ?? './test.db';

  for (const suffix of ['', '-journal']) {
    rmSync(path.resolve(root, 'prisma', dbFile + suffix), { force: true });
  }
  execSync('npx prisma db push --skip-generate', {
    cwd: root,
    env: { ...process.env, ...parsed },
    stdio: 'ignore',
  });
}
