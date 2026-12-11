import { execSync } from 'node:child_process';
import path from 'node:path';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

declare global {
  var __MONGO_REPLSET__: MongoMemoryReplSet | undefined;
}

/**
 * Starts a throwaway in-memory MongoDB replica set (Prisma needs a replica set for
 * transactions) and pushes the Prisma schema to it, so tests never touch Atlas.
 */
export default async function globalSetup(): Promise<void> {
  const replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: 'wiredTiger' },
  });
  globalThis.__MONGO_REPLSET__ = replSet;
  process.env.MONGO_URI = replSet.getUri('ticketing_test');

  execSync('npx prisma db push --skip-generate', {
    cwd: path.resolve(__dirname, '../..'),
    env: process.env,
    stdio: 'ignore',
  });
}
