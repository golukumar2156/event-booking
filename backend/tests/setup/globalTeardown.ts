/** Stops the in-memory replica set started by globalSetup. */
export default async function globalTeardown(): Promise<void> {
  await globalThis.__MONGO_REPLSET__?.stop();
}
