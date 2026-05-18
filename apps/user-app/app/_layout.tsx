import { useEffect } from "react";
import { View } from "react-native";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { useAppFonts, useAuth, useRole } from "@/hooks";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SCREEN_OPTIONS } from "@/constants";
import { usePushNotifications } from "@/services/notification";
import { Provider } from "react-redux";
import { persistor, store } from "@/store";
import { PersistGate } from "redux-persist/integration/react";
import { useMMKVBoolean } from "react-native-mmkv";
import { storage, STORAGE_KEYS } from "@/store/mmkv";

SplashScreen.preventAutoHideAsync();

function AppLayout() {
  const [hasSeenOnboarding] = useMMKVBoolean(STORAGE_KEYS.HAS_SEEN_ONBOARDING, storage);

  usePushNotifications();
  const router = useRouter();
  const segments = useSegments();
  const { isAuthenticated, isLoading: isAuthLoading, user } = useAuth();
  const { is } = useRole();

  const fontsLoaded = useAppFonts();

  useEffect(() => {
    if (isAuthLoading || !fontsLoaded) return;

    const inAuthGroup = segments[0] === "auth";
    const inOnboardingGroup = segments[0] === "onboarding";
    const isPublicRoute = ["index", "auth", "onboarding"].some(r => segments.join("/").startsWith(r));

    if (isAuthenticated) {
      if (inAuthGroup || inOnboardingGroup) router.replace(is("CUSTOMER") ? "/dashboard" : "/dashboard/bookings");
    } else {
      if (!hasSeenOnboarding) {
        if (!inOnboardingGroup) {
          router.replace("/onboarding");
        }
      } else {
        if (!isPublicRoute) {
          router.replace("/auth/login");
        }
      }
    }

    const timeout = setTimeout(async () => {
      await SplashScreen.hideAsync();
    }, 100);

    return () => clearTimeout(timeout);
  }, [isAuthenticated, isAuthLoading, fontsLoaded, segments, hasSeenOnboarding]);


  return (
    <View style={{ flex: 1, backgroundColor: "#00090D" }}>
      <Stack screenOptions={SCREEN_OPTIONS.DEFAULT}>
        <Stack.Screen name="index" options={{ animation: "fade" }} />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/register" />
        <Stack.Screen name="booking" />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaProvider>
              <KeyboardProvider>
                <AppLayout />
                <Toast position="top" bottomOffset={20} />
              </KeyboardProvider>
            </SafeAreaProvider>
          </GestureHandlerRootView>
        </PersistGate>
      </Provider>
    </>
  );
}
