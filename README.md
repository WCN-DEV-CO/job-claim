# job-claim
Minimal **poll-and-claim worker queue** over *any* record store. Bring your own store (REST, SQL, in-memory). Zero dependencies. Original code, released under MIT.
## Install
```
npm install job-claim
```
## Use
```js
const { run, tick } = require("job-claim");
const store = { listQueued: async()=>[...], markClaimed: async(id)=>{}, markDone: async(id,r)=>{}, markFailed: async(id,e)=>{} };
await tick(store, async (job) => doWork(job));
const stop = run(store, async (job) => doWork(job), { pollMs: 2000 });
```
FIFO by `created_date`. Failures call `markFailed` instead of crashing the loop.
## License
Original code, released under the [MIT License](./LICENSE). © 2026 WCN Development Co.
