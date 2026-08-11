/** WCN JobClaim — Worker job claiming with atomic lease acquisition. */
class JobClaim {
  constructor(options = {}) {
    this.leaseTimeout = options.leaseTimeout || 30000;
    this.maxRetries = options.maxRetries || 3;
    this.jobs = new Map();
  }

  addJob(id, payload) {
    this.jobs.set(id, {
      id, payload, status: 'pending', attempts: 0,
      claimedBy: null, claimedAt: null, leaseExpiry: null,
      result: null, error: null, completedAt: null
    });
  }

  claim(workerId) {
    const now = Date.now();
    for (const [id, job] of this.jobs) {
      if (job.status === 'pending' || (job.status === 'claimed' && now > job.leaseExpiry)) {
        if (job.attempts >= this.maxRetries) { job.status = 'failed'; continue; }
        job.status = 'claimed';
        job.claimedBy = workerId;
        job.claimedAt = now;
        job.leaseExpiry = now + this.leaseTimeout;
        job.attempts++;
        return { id: job.id, payload: job.payload };
      }
    }
    return null;
  }

  complete(jobId, result) {
    const job = this.jobs.get(jobId);
    if (!job || job.status !== 'claimed') return false;
    job.status = 'completed';
    job.result = result;
    job.completedAt = Date.now();
    return true;
  }

  fail(jobId, error) {
    const job = this.jobs.get(jobId);
    if (!job) return false;
    job.status = job.attempts >= this.maxRetries ? 'failed' : 'pending';
    job.error = error;
    job.claimedBy = null;
    return true;
  }

  heartbeat(jobId, workerId) {
    const job = this.jobs.get(jobId);
    if (!job || job.claimedBy !== workerId) return false;
    job.leaseExpiry = Date.now() + this.leaseTimeout;
    return true;
  }

  stats() {
    const counts = { pending: 0, claimed: 0, completed: 0, failed: 0 };
    for (const job of this.jobs.values()) counts[job.status]++;
    return { total: this.jobs.size, ...counts };
  }

  getPending() { return [...this.jobs.values()].filter(j => j.status === 'pending'); }
  getActive() { return [...this.jobs.values()].filter(j => j.status === 'claimed'); }
}

module.exports = { JobClaim };
