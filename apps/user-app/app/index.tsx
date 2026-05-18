import { useAppSelector, useRole } from "@/hooks";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { View, Image, StyleSheet } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { useMMKVBoolean } from "react-native-mmkv";
import { storage, STORAGE_KEYS } from "@/store/mmkv";

export default function Index() {
  const { loading, sessionValid } = useAppSelector(state => state.auth);
  const { is } = useRole();
  const router = useRouter();

  const [hasSeenOnboarding] = useMMKVBoolean(STORAGE_KEYS.HAS_SEEN_ONBOARDING, storage);

  useEffect(() => {
    if (loading) return;

    if (sessionValid) {
      router.replace(is("CUSTOMER") ? "/dashboard" : "/dashboard/bookings");
    } else {
      if (hasSeenOnboarding) router.replace("/auth/login");
      else router.replace("/onboarding");
    }

    const timeout = setTimeout(async () => {
      await SplashScreen.hideAsync();
    }, 100);

    return () => clearTimeout(timeout);
  }, [loading, sessionValid]);

  return (
    <View style={styles.container}>
      <Image source={require("@/assets/native/splash.png")} style={styles.logo} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#00090D",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    flexDirection: "column",
    gap: 5,
  },
  logo: { width: 200, resizeMode: "contain" },
  tagline: {
    fontFamily: "DMSans-Regular",
    color: "#9CA3AF",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 20,
  },
});
