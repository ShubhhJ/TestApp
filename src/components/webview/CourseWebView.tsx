import { useWebView } from '@/src/hooks/useWebView';
import type { CourseViewModel } from '@/src/types/course.types';
import { buildCourseHtml } from '@/src/utils/courseHtmlTemplate';
import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import WebView from 'react-native-webview';
import { WebViewError } from './WebViewError';

interface CourseWebViewProps {
  course: CourseViewModel;
}

interface ErrorState {
  code?: number;
  description?: string;
}

export function CourseWebView({ course }: CourseWebViewProps) {
  const { webViewRef, sendMessage, createMessageHandler } = useWebView();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ErrorState | null>(null);
  const [html] = useState(() => buildCourseHtml(course));

  const handleMessage = createMessageHandler({
    WEBVIEW_READY: () => {
      // Send course data to WebView when it's ready
      sendMessage('COURSE_DATA', course);
    },
    USER_ACTION: (payload) => {
      // Handle user actions from WebView if needed
    },
  });

  const handleLoadEnd = () => {
    setLoading(false);
  };

  const handleError = (event: any) => {
    setLoading(false);
    setError({
      code: event.nativeEvent.code,
      description: event.nativeEvent.description,
    });
  };

  const handleHttpError = (event: any) => {
    if (event.nativeEvent.statusCode >= 400) {
      setLoading(false);
      setError({
        code: event.nativeEvent.statusCode,
        description: event.nativeEvent.description || 'HTTP Error',
      });
    }
  };

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    webViewRef.current?.reload();
  };

  if (error) {
    return (
      <WebViewError
        code={error.code}
        description={error.description}
        onRetry={handleRetry}
      />
    );
  }

  return (
    <View className="flex-1 bg-white">
      {loading && (
        <View className="absolute inset-0 items-center justify-center bg-white z-10">
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      )}
      <WebView
        ref={webViewRef}
        source={{ html }}
        onMessage={handleMessage}
        onLoadEnd={handleLoadEnd}
        onError={handleError}
        onHttpError={handleHttpError}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={false}
        style={{ flex: 1, backgroundColor: '#ffffff' }}
      />
    </View>
  );
}
