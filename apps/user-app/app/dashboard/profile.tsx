import { useLogoutMutation } from "@/api";
import { AppText, DashboardHeader } from "@/components";
import { PRIVACY_POLICY_URL } from "@/constants";
import { logoutThunk, useAppDispatch, useDebouncedRouter, useExternalLink, useSupportChat } from "@/hooks";
import { useScreenHeader } from "@/hooks/useScreenHeader";
import { callApi, getDeviceId } from "@/utils";
import { useRouter } from "expo-router";
import React from "react";
import { View, Image, ScrollView, StyleSheet, TouchableOpacity } from "react-native";

export default function ProfileScreen() {
  const debouncePress = useDebouncedRouter();
  useScreenHeader({
    header: (
      <DashboardHeader
        showLocation
        showEmail
        customButton={
          <TouchableOpacity style={styles.iconButton} activeOpacity={0.7} onPress={() => debouncePress.push("/profile/profileDetails")}>
            <Image source={require("@/assets/icons/pencil.png")} style={styles.icon} />
          </TouchableOpacity>
        }
      />
    ),
  });

  const router = useRouter();
  const dispatch = useAppDispatch();
  const { startSupportChat, isStartingSupportChat } = useSupportChat();

  const [logout, { isLoading }] = useLogoutMutation();
  async function handleLogout() {
    const deviceId = await getDeviceId();
    await callApi(logout, { deviceId }, { error: "Logged out successfully", serverSuccess: true }, null, () => {
      dispatch(logoutThunk());
      router.replace("/auth/login");
    });
  }

  const { openLink } = useExternalLink();

  return (
    <View style={styles.rootContainer}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.container, { paddingBottom: 30 }]}>
        {/* ===== SETTINGS SECTION ===== */}
        <View style={styles.sectionContainer}>
          {[
            { title: "Settings & Security", icon: require("@/assets/icons/settings.png"), href: "/profile/settings" },
            // { title: "Traveler Preferences", icon: require("@/assets/icons/travel.png"), href: "/profile/travelerPreferences" },
            { title: "Terms of Service", icon: require("@/assets/icons/terms.png"), href: "/profile/terms", externalLink: PRIVACY_POLICY_URL },
            // { title: "Privacy Policy", icon: require("@/assets/icons/privacy.png"), href: "/profile/" },
            { title: "Support", icon: require("@/assets/icons/support.png"), href: "/profile/support" },
          ].map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.optionRow}
              activeOpacity={0.7}
              onPress={() => {
                if (item.title === "Support") {
                  startSupportChat();
                  return;
                }

                if (item.externalLink) {
                  openLink(item.externalLink);
                  return;
                }

                debouncePress.push(item.href as any);
              }}
            >
              <View style={styles.optionLeft}>
                <Image source={item.icon} style={styles.optionIcon} resizeMode="contain" />
                <AppText style={styles.optionText}>{item.title === "Support" && isStartingSupportChat ? "Opening Support Chat..." : item.title}</AppText>
              </View>
              <Image source={require("@/assets/icons/arrow-right.png")} style={styles.arrowIcon} resizeMode="contain" />
            </TouchableOpacity>
          ))}
        </View>

        {/* ===== LOGOUT BUTTON ===== */}
        <TouchableOpacity disabled={isLoading} style={styles.logoutBtn} activeOpacity={0.8} onPress={handleLogout}>
          <Image source={require("@/assets/icons/logout.png")} style={styles.logoutIcon} />
          <AppText style={styles.logoutText}>{isLoading ? "Logging out..." : "Logout Your Account"}</AppText>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

/* ======================= STYLES ======================= */
const styles = StyleSheet.create({
  rootContainer: { flex: 1, backgroundColor: "#F8FAFC" },
  container: {
    flex: 1,
    justifyContent: "space-between",
    padding: 20,
  },

  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  icon: { width: 22, height: 22, tintColor: "white" },

  // ===== menu =====
  sectionContainer: {
    gap: 10,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#E6E8E9",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  optionLeft: { flexDirection: "row", alignItems: "center" },
  optionIcon: { width: 20, height: 20, marginRight: 12 },
  optionText: { fontSize: 15, color: "#001C34" },
  arrowIcon: { width: 14, height: 14, tintColor: "#001C34" },

  logoutBtn: {
    alignItems: "center",
    marginTop: "auto",
    borderWidth: 1,
    borderColor: "#D00707",
    borderRadius: 16,
    padding: 16,
    backgroundColor: "#FFF1F3",
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  logoutText: { color: "#D00707", fontWeight: "500" },

  logoutIcon: {
    width: 18,
    height: 18,
    tintColor: "#D00707",
  },
});
