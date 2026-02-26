import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Oops!' }} />
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-6xl mb-4">404</Text>
          <Text className="text-2xl font-bold text-gray-900 mb-2">Page Not Found</Text>
          <Text className="text-gray-600 text-center mb-8">
            The page you're looking for doesn't exist.
          </Text>
          <Link href="/" className="text-primary-600 font-semibold text-lg">
            Go to Home
          </Link>
        </View>
      </SafeAreaView>
    </>
  );
}
