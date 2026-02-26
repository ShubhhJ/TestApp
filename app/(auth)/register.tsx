import { RegisterForm } from '@/src/components/auth/RegisterForm';
import { Card } from '@/src/components/ui/Card';
import type { RegisterFormData } from '@/src/schemas/auth.schema';
import { useAuthStore } from '@/src/store/auth.store';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RegisterScreen() {
  const router = useRouter();
  const { register, status, error } = useAuthStore();

  // Navigate when authenticated
  useEffect(() => {
    if (status === 'authenticated') {
      router.replace('/(tabs)');
    }
  }, [status]);

  const handleRegister = async (data: RegisterFormData) => {
    try {
      Keyboard.dismiss();
      await register(data);
      // Navigation handled by useEffect above
    } catch (err) {
      // Error is already set in store
    }
  };

  const navigateToLogin = () => {
    router.back();
  };

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 32 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="mb-8">
            <Text className="text-3xl font-bold text-gray-900 mb-2">Create Account</Text>
            <Text className="text-base text-gray-600">Join us and start learning today</Text>
          </View>

          <Card className="p-6">
            <RegisterForm
              onSubmit={handleRegister}
              loading={status === 'loading'}
              error={error}
            />
          </Card>

          <View className="flex-row justify-center mt-6">
            <Text className="text-gray-600">Already have an account? </Text>
            <Pressable onPress={navigateToLogin}>
              <Text className="text-primary-600 font-semibold">Sign in</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
