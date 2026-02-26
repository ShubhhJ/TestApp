import { scheduleBookmarkMilestoneNotification } from '@/src/hooks/useNotifications';
import { useBookmarkStore } from '@/src/store/bookmarks.store';

/**
 * Hook to manage bookmarks
 * Provides CRUD operations and milestone notification trigger
 */
export function useBookmarks() {
  const {
    bookmarkedIds,
    toggleBookmark,
    isBookmarked,
    getBookmarkedCourses,
    clearAll,
  } = useBookmarkStore();

  const handleToggleBookmark = (id: string) => {
    const wasBookmarked = isBookmarked(id);
    toggleBookmark(id);

    // Trigger milestone notification at 5 bookmarks
    if (!wasBookmarked && bookmarkedIds.length === 4) {
      // Will reach 5 after this toggle
      scheduleBookmarkMilestoneNotification();
    }
  };

  return {
    bookmarkedIds,
    bookmarkCount: bookmarkedIds.length,
    toggleBookmark: handleToggleBookmark,
    isBookmarked,
    getBookmarkedCourses,
    clearAll,
  };
}
