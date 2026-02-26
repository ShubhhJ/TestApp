import { CourseWebView } from '@/src/components/webview/CourseWebView';
import { useCoursesStore } from '@/src/store/courses.store';
import type { CourseViewModel } from '@/src/types/course.types';
import { Stack, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CourseWebViewScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const courses = useCoursesStore((state) => state.courses);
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

  return (
    <>
      <Stack.Screen
        options={{
          title: course.title,
          headerShown: true,
        }}
      />
      <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
        <CourseWebView course={course} />
      </SafeAreaView>
    </>
  );
}
