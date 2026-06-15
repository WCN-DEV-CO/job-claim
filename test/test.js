const assert = require("assert");
const { claimNext, tick } = require("../src/index.js");
function makeStore(jobs) {
  const state = { jobs: [...jobs], claimed: [], done: [], failed: [] };
  return { state,
    listQueued: async () => state.jobs.filter((j) => !state.claimed.includes(j.id)),
    markClaimed: async (id) => state.claimed.push(id),
    markDone: async (id, r) => state.done.push({ id, r }),
    markFailed: async (id, e) => state.failed.push({ id, e }) };
}
(async () => {
  const store = makeStore([{ id: "b", created_date: "2026-01-02T00:00:00Z" }, { id: "a", created_date: "2026-01-01T00:00:00Z" }]);
  assert.strictEqual((await claimNext(store)).id, "a");
  const res = await tick(store, async (j) => `did ${j.id}`);
  assert.strictEqual(res.ok, true); assert.strictEqual(res.job.id, "b");
  assert.strictEqual(await tick(store, async () => "x"), null);
  const fs = makeStore([{ id: "z", created_date: "2026-01-01T00:00:00Z" }]);
  const f = await tick(fs, async () => { throw new Error("boom"); });
  assert.strictEqual(f.ok, false); assert.strictEqual(fs.state.failed.length, 1);
  console.log("job-claim: all tests passed");
})();
