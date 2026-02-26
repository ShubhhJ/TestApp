import { Avatar } from '@/src/components/ui/Avatar';
import { Button } from '@/src/components/ui/Button';
import { Card } from '@/src/components/ui/Card';
import { useBookmarks } from '@/src/hooks/useBookmarks';
import { useBookmarkStore } from '@/src/store/bookmarks.store';
import { useAuthStore } from '@/src/store/auth.store';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateAvatar, status } = useAuthStore();
  const { bookmarkCount } = useBookmarks();
  const enrolledCount = useBookmarkStore((state) => state.enrolledIds.length);
  const [uploading, setUploading] = useState(false);

  // Navigate to login when logged out
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/(auth)/login');
    }
  }, [status]);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            await logout();
          },
        },
      ]
    );
  };

  const handleAvatarPress = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant camera roll permissions to update your avatar.'
        );
        return;
      }

      // Pick image
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setUploading(true);
        try {
          await updateAvatar(result.assets[0].uri);
          Alert.alert('Success', 'Avatar updated successfully!');
        } catch (error: any) {
          Alert.alert('Error', error.message || 'Failed to update avatar');
        } finally {
          setUploading(false);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  if (!user) {
    return null;
  }

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <ScrollView className="flex-1">
        <View className="p-6">
          {/* Header */}
          <Text className="text-2xl font-bold text-gray-900 mb-6">Profile</Text>

          {/* User Info Card */}
          <Card className="p-6 mb-6">
            <View className="items-center mb-6">
              <Pressable onPress={handleAvatarPress} disabled={uploading}>
                <View className="relative">
                  <Avatar
                    uri={user.avatarUrl}
                    name={user.username}
                    size="xl"
                    className="mb-4"
                  />
                  {uploading && (
                    <View className="absolute inset-0 bg-black/50 rounded-full items-center justify-center">
                      <Text className="text-white text-sm">Uploading...</Text>
                    </View>
                  )}
                  <View className="absolute bottom-4 right-0 bg-primary-600 rounded-full p-2">
                    <Text className="text-white text-xs">📷</Text>
                  </View>
                </View>
              </Pressable>
              <Text className="text-xl font-bold text-gray-900 mb-1">
                {user.username}
              </Text>
              <Text className="text-base text-gray-600">{user.email}</Text>
            </View>

            <View className="border-t border-gray-200 pt-4">
              <View className="flex-row items-center justify-between py-3">
                <Text className="text-base text-gray-600">Role</Text>
                <Text className="text-base font-semibold text-gray-900">
                  {user.role}
                </Text>
              </View>
              <View className="flex-row items-center justify-between py-3 border-t border-gray-200">
                <Text className="text-base text-gray-600">Email Verified</Text>
                <Text className="text-base font-semibold text-gray-900">
                  {user.isEmailVerified ? '✅ Yes' : '❌ No'}
                </Text>
              </View>
            </View>
          </Card>

          {/* Stats Card */}
          <Card className="p-6 mb-6">
            <Text className="text-lg font-bold text-gray-900 mb-4">Your Stats</Text>
            <View className="flex-row justify-around">
              <View className="items-center">
                <Text className="text-3xl font-bold text-primary-600 mb-1">
                  {bookmarkCount}
                </Text>
                <Text className="text-sm text-gray-600">Bookmarks</Text>
              </View>
              <View className="items-center">
                <Text className="text-3xl font-bold text-primary-600 mb-1">{enrolledCount}</Text>
                <Text className="text-sm text-gray-600">Enrolled</Text>
              </View>
              <View className="items-center">
                <Text className="text-3xl font-bold text-primary-600 mb-1">0</Text>
                <Text className="text-sm text-gray-600">Completed</Text>
              </View>
            </View>
          </Card>

          {/* Quick Actions */}
          <Card className="p-4 mb-6">
            <Text className="text-lg font-bold text-gray-900 mb-3">Quick Actions</Text>
            <Pressable
              onPress={() => router.push('/(tabs)')}
              className="flex-row items-center py-3 border-b border-gray-200"
            >
              <Text className="text-2xl mr-3">📚</Text>
              <Text className="text-base text-gray-900 flex-1">Browse Courses</Text>
              <Text className="text-gray-400">›</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/(tabs)/bookmarks')}
              className="flex-row items-center py-3"
            >
              <Text className="text-2xl mr-3">🔖</Text>
              <Text className="text-base text-gray-900 flex-1">My Bookmarks</Text>
              <Text className="text-gray-400">›</Text>
            </Pressable>
          </Card>

          {/* Actions */}
          <View className="space-y-3">
            <Button
              title="Logout"
              onPress={handleLogout}
              variant="danger"
              loading={status === 'loading'}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
