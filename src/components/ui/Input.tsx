import { colors } from '@/src/constants/colors';
import { Feather } from '@expo/vector-icons';
import React, { forwardRef, useState } from 'react';
import { Pressable, Text, TextInput, TextInputProps, View } from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  isPassword?: boolean;
}

export const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, isPassword = false, className = '', ...props }, ref) => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    return (
      <View className="mb-4">
        {label && <Text className="text-sm font-medium text-gray-700 mb-1">{label}</Text>}
        <View className="relative">
          <TextInput
            ref={ref}
            className={`
              border rounded-lg px-4 py-3 text-base
              ${error ? 'border-error' : 'border-gray-300'}
              ${error ? 'focus:border-error' : 'focus:border-primary-600'}
              bg-white text-gray-900
              ${className}
            `}
            placeholderTextColor="#9ca3af"
            secureTextEntry={isPassword && !isPasswordVisible}
            {...props}
          />
          {isPassword && (
            <Pressable
              onPress={() => setIsPasswordVisible(!isPasswordVisible)}
              className="absolute right-4 top-4"
            >
              <Feather
                name={isPasswordVisible ? 'eye-off' : 'eye'}
                size={20}
                color={colors.primary[600]}
              />
            </Pressable>
          )}
        </View>
        {error && <Text className="text-error text-sm mt-1">{error}</Text>}
      </View>
    );
  }
);

Input.displayName = 'Input';
