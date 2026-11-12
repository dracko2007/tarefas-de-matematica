// app.config.ts — Configuração Expo para Estudos Shougakkou Mobile

import { ExpoConfig, ConfigContext } from 'expo/config';

const config: ExpoConfig = {
  name: 'Estudos Shougakkou',
  slug: 'estudos-shougakkou',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#ffffff',
  },
  platforms: ['ios', 'android'],
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTabletMode: true,
    bundleIdentifier: 'com.estudosshougakkou.app',
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#ffffff',
    },
    package: 'com.estudosshougakkou.app',
    permissions: ['INTERNET', 'RECORD_AUDIO'],
  },
  plugins: [
    [
      'expo-av',
      {
        microphonePermission: 'Allow Estudos Shougakkou to access your microphone for pronunciation practice.',
      },
    ],
  ],
};

export default ({ config }: ConfigContext) => ({
  ...config,
  ...ExpoConfig,
});
