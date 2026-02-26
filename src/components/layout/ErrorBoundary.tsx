import { Button } from '@/src/components/ui/Button';
import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Text, View } from 'react-native';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error Boundary component to catch React errors
 * Must be a class component as error boundaries require lifecycle methods
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <View className="flex-1 items-center justify-center p-8 bg-white">
          <Text className="text-6xl mb-4">😵</Text>
          <Text className="text-2xl font-bold text-gray-900 mb-2 text-center">
            Something went wrong
          </Text>
          <Text className="text-base text-gray-600 mb-6 text-center">
            {this.state.error?.message || 'An unexpected error occurred'}
          </Text>
          <Button title="Try Again" onPress={this.handleReset} variant="primary" />
        </View>
      );
    }

    return this.props.children;
  }
}
