// The publication job shares a queue with other feeds. Defer longer waits
// to the next scheduled run instead of holding the queue indefinitely.
const maxWait = 240_000;

export class InstagramRateLimit extends Error {
  constructor(response) {
    super('Instagram returned HTTP 429');
    const header = response.headers.get('retry-after')?.trim();
    const delay = /^\d+$/.test(header) ? Number(header) * 1000 : Date.parse(header) - Date.now();
    this.wait = Math.max(120_000, Number.isNaN(delay) ? 0 : delay);
  }
}

export function checkLimit(response) {
  if (response.status === 429) throw new InstagramRateLimit(response);
}

export async function withBackoff(collect, sleep = ms => new Promise(resolve => setTimeout(resolve, ms))) {
  try {
    return await collect();
  } catch (error) {
    if (!(error instanceof InstagramRateLimit)) throw error;
    if (error.wait > maxWait) {
      throw new Error('Instagram HTTP 429 cooldown exceeds the retry budget. Deferring to a later run.');
    }
    console.warn('Instagram HTTP 429. Waiting ' + error.wait / 1000 + ' seconds before one retry.');
    await sleep(error.wait);
    return collect();
  }
}
