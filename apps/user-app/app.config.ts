import "tsx/cjs";
import { ExpoConfig } from "expo/config";

module.exports = ({ config }: { config: ExpoConfig }): ExpoConfig => ({
  ...config,
  name: "Sky Greeter",
  slug: "worldwidegreeter",
  owner: "nevarasolutions",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/native/icon.png",
  scheme: "worldwidegreeter",
  userInterfaceStyle: "automatic",
  newArchEnabled: true,
  ios: {
    supportsTablet: true,
    usesAppleSignIn: true,
    bundleIdentifier: "com.nevarasolutions.skygreeter",
    googleServicesFile: "./GoogleService-Info.plist",
    config: {
      googleMapsApiKey: "AIzaSyCHwttwJpPmXZijB5bqt45VSjPFRYxvHtY",
    },
  },
  android: {
    package: "com.nevarasolutions.skygreeter",
    googleServicesFile: "./google-services.json",
    adaptiveIcon: {
      backgroundColor: "#E6F4FE",
      foregroundImage: "./assets/native/icon.png",
      backgroundImage: "./assets/native/icon.png",
      monochromeImage: "./assets/native/icon.png",
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
    softwareKeyboardLayoutMode: "resize",
    permissions: [
      "android.permission.INTERNET",
      "android.permission.VIBRATE",
      "android.permission.USE_FULL_SCREEN_INTENT",
      "android.permission.FOREGROUND_SERVICE",
      "android.permission.WAKE_LOCK",
      "android.permission.POST_NOTIFICATIONS",
    ],
    config: {
      googleMaps: {
        apiKey: "AIzaSyCHwttwJpPmXZijB5bqt45VSjPFRYxvHtY",
      },
    },
  },
  web: {
    output: "static",
    favicon: "./assets/images/favicon.png",
  },
  plugins: [
    "./plugins/withAndroidCallConfig.ts",
    "./plugins/withIosCallkeep.ts",
    "expo-router",
    "expo-font",
    "expo-secure-store",
    "expo-web-browser",
    [
      "expo-splash-screen",
      {
        backgroundColor: "#00090D",
        image: "./assets/native/splash.png",
        resizeMode: "contain",
        imageWidth: 200,
      },
    ],
    "expo-apple-authentication",
    [
      "@react-native-google-signin/google-signin",
      {
        iosUrlScheme: "com.googleusercontent.apps.1041513404454-m35p3s7rnl4i7ceau77ppv6eoki59bl5",
      },
    ],
    "@react-native-firebase/app",
    "@react-native-firebase/messaging",
    [
      "expo-build-properties",
      {
        android: {
          extraMavenRepos: ["../../node_modules/@notifee/react-native/android/libs"],
        },
        ios: {
          useFrameworks: "static",
        },
      },
    ],
    [
      "expo-maps",
      {
        requestLocationPermission: true,
        locationPermission: "Allow $(PRODUCT_NAME) to use your location",
      },
    ],
    [
      "expo-location",
      {
        locationAlwaysAndWhenInUsePermission: "Allow $(PRODUCT_NAME) to use your location.",
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  extra: {
    router: {},
    eas: {
      projectId: "23c24ae3-6413-4de6-a858-52247b77378c",
    },
  },
});
