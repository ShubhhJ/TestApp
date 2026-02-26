import { REFRESH_MIN_DISPLAY_MS } from '@/src/constants/config';
import { useCallback, useState } from 'react';

/**
 * Hook for pull-to-refresh with minimum display duration
 * Prevents jank by ensuring spinner shows for at least 800ms
 */
export function useRefreshControl(onRefresh: () => Promise<void>) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    const startTime = Date.now();

    try {
      await onRefresh();
    } catch (error) {
    }

    // Ensure minimum display duration
    const elapsed = Date.now() - startTime;
    const remaining = REFRESH_MIN_DISPLAY_MS - elapsed;

    if (remaining > 0) {
      await new Promise((resolve) => setTimeout(resolve, remaining));
    }

    setRefreshing(false);
  }, [onRefresh]);

  return { refreshing, onRefresh: handleRefresh };
}
