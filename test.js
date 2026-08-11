const { JobClaim } = require('./src/index');
const queue = new JobClaim({ leaseTimeout: 5000, maxRetries: 3 });
queue.addJob('j1', { task: 'render' });
queue.addJob('j2', { task: 'encode' });
queue.addJob('j3', { task: 'upload' });
const job = queue.claim('worker-1');
console.log('Claimed:', job);
queue.complete(job.id, { success: true });
console.log('Stats:', queue.stats());
