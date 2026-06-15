// job-claim — minimal poll-and-claim worker queue over any record store.
// Original code, released under MIT. Bring your own store.
function oldestFirst(a, b) { return new Date(a.created_date) - new Date(b.created_date); }
async function claimNext(store) {
  const queued = await store.listQueued();
  if (!queued || queued.length === 0) return null;
  const job = [...queued].sort(oldestFirst)[0];
  await store.markClaimed(job.id);
  return job;
}
async function tick(store, handler) {
  const job = await claimNext(store);
  if (!job) return null;
  try {
    const result = await handler(job);
    await store.markDone(job.id, result);
    return { job, ok: true, result };
  } catch (err) {
    await store.markFailed(job.id, String(err));
    return { job, ok: false, error: String(err) };
  }
}
function run(store, handler, { pollMs = 2000 } = {}) {
  let stopped = false;
  (async () => { while (!stopped) { const h = await tick(store, handler); if (!h) await new Promise((r) => setTimeout(r, pollMs)); } })();
  return () => { stopped = true; };
}
module.exports = { claimNext, tick, run };
