import { BookmarkButton } from '@/src/components/course/BookmarkButton';
import { Badge } from '@/src/components/ui/Badge';
import { Button } from '@/src/components/ui/Button';
import { useBookmarks } from '@/src/hooks/useBookmarks';
import { useBookmarkStore } from '@/src/store/bookmarks.store';
import { useCoursesStore } from '@/src/store/courses.store';
import type { CourseViewModel } from '@/src/types/course.types';
import { formatEnrollmentCount, formatPrice, formatRating } from '@/src/utils/formatters';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CourseDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const courses = useCoursesStore((state) => state.courses);
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const enrollCourse = useBookmarkStore((state) => state.enrollCourse);
  const checkEnrolled = useBookmarkStore((state) => state.isEnrolled);
  const [course, setCourse] = useState<CourseViewModel | null>(null);

  useEffect(() => {
    // Find course from store
    const foundCourse = courses.find((c) => c.id === id);
    if (foundCourse) {
      setCourse(foundCourse);
    }
  }, [id, courses]);

  if (!course) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      </SafeAreaView>
    );
  }

  const enrolled = course ? checkEnrolled(course.id) : false;

  const handleEnroll = () => {
    if (course) enrollCourse(course.id);
  };

  const handleViewContent = () => {
    router.push(`/course/webview/${course.id}`);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Course Details',
          headerShown: true,
        }}
      />
      <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
        <ScrollView className="flex-1">
          {/* Hero Image */}
          <View className="relative">
            <Image
              source={{ uri: course.thumbnailUrl }}
              style={{ width: '100%', height: 250 }}
              contentFit="cover"
            />
            
            {/* Bookmark Button Overlay */}
            <View className="absolute top-4 right-4">
              <BookmarkButton
                isBookmarked={isBookmarked(course.id)}
                onPress={() => toggleBookmark(course.id)}
              />
            </View>
          </View>

          {/* Course Info */}
          <View className="p-6">
            {/* Title & Category */}
            <View className="mb-4">
              <Badge label={course.category} variant="primary" className="mb-3" />
              <Text className="text-2xl font-bold text-gray-900 mb-2">
                {course.title}
              </Text>
              <View className="flex-row items-center">
                <Text className="text-lg text-gray-700 mr-1">⭐</Text>
                <Text className="text-lg font-semibold text-gray-900 mr-2">
                  {formatRating(course.rating)}
                </Text>
                <Text className="text-sm text-gray-600">
                  ({formatEnrollmentCount(course.enrollmentCount)} students)
                </Text>
              </View>
            </View>

            {/* Price */}
            <View className="mb-6">
              <Text className="text-3xl font-bold text-primary-600">
                {formatPrice(course.price)}
              </Text>
            </View>

            {/* Description */}
            <View className="mb-6">
              <Text className="text-lg font-bold text-gray-900 mb-2">About this course</Text>
              <Text className="text-base text-gray-700 leading-6">
                {course.description}
              </Text>
            </View>

            {/* Instructor */}
            {course.instructor && (
              <View className="mb-6 p-4 bg-gray-50 rounded-lg">
                <Text className="text-lg font-bold text-gray-900 mb-3">Instructor</Text>
                <View className="flex-row items-center">
                  {course.instructor.avatarUrl ? (
                    <Image
                      source={{ uri: course.instructor.avatarUrl }}
                      style={{ width: 50, height: 50, borderRadius: 25 }}
                      contentFit="cover"
                    />
                  ) : (
                    <View className="w-12 h-12 rounded-full bg-primary-600 items-center justify-center">
                      <Text className="text-white text-lg font-bold">
                        {(course.instructor.username ?? '?').charAt(0).toUpperCase()}
                      </Text>
                    </View>
                  )}
                  <View className="ml-3 flex-1">
                    <Text className="text-base font-semibold text-gray-900">
                      {course.instructor.username ?? 'Unknown'}
                    </Text>
                    <Text className="text-sm text-gray-600">
                      {course.instructor.email ?? ''}
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Course Details */}
            <View className="mb-6">
              <Text className="text-lg font-bold text-gray-900 mb-3">Course Details</Text>
              <View className="space-y-2">
                <View className="flex-row items-center py-2">
                  <Text className="text-base text-gray-600 flex-1">Category</Text>
                  <Text className="text-base font-semibold text-gray-900">
                    {course.category}
                  </Text>
                </View>
                <View className="flex-row items-center py-2 border-t border-gray-200">
                  <Text className="text-base text-gray-600 flex-1">Students Enrolled</Text>
                  <Text className="text-base font-semibold text-gray-900">
                    {formatEnrollmentCount(course.enrollmentCount)}
                  </Text>
                </View>
                <View className="flex-row items-center py-2 border-t border-gray-200">
                  <Text className="text-base text-gray-600 flex-1">Rating</Text>
                  <Text className="text-base font-semibold text-gray-900">
                    {formatRating(course.rating)} ⭐
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Bottom Action Bar */}
        <View className="p-4 border-t border-gray-200 bg-white">
          {enrolled ? (
            <Button
              title="View Course Content"
              onPress={handleViewContent}
              variant="secondary"
            />
          ) : (
            <Button
              title={`Enroll Now - ${formatPrice(course.price)}`}
              onPress={handleEnroll}
              variant="primary"
            />
          )}
        </View>
      </SafeAreaView>
    </>
  );
}
