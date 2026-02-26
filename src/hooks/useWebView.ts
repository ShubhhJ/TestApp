import { useCallback, useRef } from 'react';
import type WebView from 'react-native-webview';

interface WebViewMessage {
  type: string;
  payload?: any;
}

/**
 * Hook for managing WebView ref and postMessage communication
 */
export function useWebView() {
  const webViewRef = useRef<WebView>(null);

  /**
   * Send message to WebView
   */
  const sendMessage = useCallback((type: string, payload?: any) => {
    const message: WebViewMessage = { type, payload };
    const script = `
      window.postMessage(${JSON.stringify(message)}, '*');
      true; // Required by Android
    `;
    webViewRef.current?.injectJavaScript(script);
  }, []);

  /**
   * Create message handler
   */
  const createMessageHandler = useCallback(
    (handlers: Record<string, (payload?: any) => void>) => {
      return (event: any) => {
        try {
          const data = JSON.parse(event.nativeEvent.data);
          const handler = handlers[data.type];
          if (handler) {
            handler(data.payload);
          }
        } catch (error) {
        }
      };
    },
    []
  );

  return {
    webViewRef,
    sendMessage,
    createMessageHandler,
  };
}
