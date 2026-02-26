/**
 * Retry a function with exponential backoff and jitter
 * @param fn Function to retry
 * @param maxAttempts Maximum number of attempts (default: 3)
 * @param baseDelayMs Base delay in milliseconds (default: 500)
 * @returns Promise with the result of the function
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  maxAttempts = 3,
  baseDelayMs = 500,
): Promise<T> {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      const status = (error as any)?.response?.status;

      // Don't retry client errors (except 429 Too Many Requests)
      if (status && status >= 400 && status < 500 && status !== 429) {
        throw error;
      }

      if (attempt < maxAttempts) {
        // Exponential backoff with jitter
        const delay = baseDelayMs * Math.pow(2, attempt - 1);
        const jitter = delay * 0.2 * (Math.random() * 2 - 1);
        await new Promise((resolve) => setTimeout(resolve, delay + jitter));
      }
    }
  }

  throw lastError!;
}
