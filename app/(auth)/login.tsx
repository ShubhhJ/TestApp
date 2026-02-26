import { LoginForm } from '@/src/components/auth/LoginForm';
import { Card } from '@/src/components/ui/Card';
import type { LoginFormData } from '@/src/schemas/auth.schema';
import { useAuthStore } from '@/src/store/auth.store';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LoginScreen() {
  const router = useRouter();
  const { login, status, error } = useAuthStore();

  useEffect(() => {
    if (status === 'authenticated') {
      router.replace('/(tabs)');
    }
  }, [status]);

  const handleLogin = async (data: LoginFormData) => {
    try {
      Keyboard.dismiss();
      await login(data);
    } catch (err) {
    }
  };

  const navigateToRegister = () => {
    router.push('/(auth)/register');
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
            <Text className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</Text>
            <Text className="text-base text-gray-600">Sign in to continue learning</Text>
          </View>

          <Card className="p-6">
            <LoginForm
              onSubmit={handleLogin}
              loading={status === 'loading'}
              error={error}
            />
          </Card>

          <View className="flex-row justify-center mt-6">
            <Text className="text-gray-600">Don't have an account? </Text>
            <Pressable onPress={navigateToRegister}>
              <Text className="text-primary-600 font-semibold">Sign up</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
