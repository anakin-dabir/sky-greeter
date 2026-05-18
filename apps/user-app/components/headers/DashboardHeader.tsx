import React, { ReactNode } from "react";
import { View, Image, StyleSheet, TouchableOpacity } from "react-native";
import { AppText } from "../StyledText";
import { useAppSelector, useDebouncedRouter } from "@/hooks";
import { getFullName } from "@ui/utils/getFullName";
import { Avatar } from "../Avatar";
import { LocationManager } from "../LocationManager";
import { NotificationButtonWithBadge } from "./NotificationButtonWithBadge";
import { ChatButtonWithBadge } from "./ChatButtonWithBadge";

type DashboardHeaderProps = {
  bottomContent?: ReactNode;
  showLocation?: boolean;
  showEmail?: boolean;
  customButton?: ReactNode;
};

export function DashboardHeader({ bottomContent, showLocation, showEmail, customButton }: DashboardHeaderProps) {
  const user = useAppSelector(state => state.auth.user);
  const debouncedRouter = useDebouncedRouter();

  return (
    <View style={[styles.headerContainer]}>
      <View style={[styles.absoluteCenter]}>
        <Image source={require("@/assets/images/plane-bg.png")} style={styles.bgImage} resizeMode="contain" />
      </View>

      <View style={styles.headerContent}>
        <View style={styles.topRow}>
          <View style={styles.userInfo}>
            <Avatar user={user} />
            <View style={[showEmail && { flexDirection: "column-reverse" }]}>
              <AppText style={[styles.welcomeText, { maxWidth: 200 }]} numberOfLines={1}>
                {showEmail ? user?.email : "Welcome back! 🎉"}
              </AppText>
              <AppText style={styles.userName}>{getFullName(user)}</AppText>
            </View>
          </View>

          <View style={styles.iconRow}>
            {customButton ? (
              customButton
            ) : (
              <>
                <ChatButtonWithBadge />
                <NotificationButtonWithBadge />
              </>
            )}
          </View>
        </View>

        {showLocation && <LocationManager />}
        {bottomContent && bottomContent}
      </View>
    </View>
  );
}

const DefaultLocation = ({ user }) => (
  <View style={styles.locationTag}>
    <Image source={require("@/assets/icons/location.png")} style={styles.locationIcon} />
    <AppText style={styles.locationText}>{user.location ?? "Denver, CO, USA"}</AppText>
  </View>
);

const styles = StyleSheet.create({
  headerContainer: {
    position: "relative",
    backgroundColor: "#001a24f1",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: "hidden",
    paddingVertical: 20,
  },
  absoluteCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  bgImage: {
    width: "100%",
    height: "100%",
  },
  headerContent: {
    paddingHorizontal: 16,
    gap: 20,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  btns: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  userInfo: { flexDirection: "row", alignItems: "center", gap: 10 },
  welcomeText: { color: "#B0B8BB", fontSize: 13 },
  userName: { color: "white", fontWeight: "600", fontSize: 16 },
  iconRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  icon: { width: 22, height: 22, tintColor: "white" },

  locationTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    alignSelf: "flex-start",
    gap: 6,
  },
  locationIcon: {
    width: 16,
    height: 16,
    tintColor: "white",
  },
  locationText: {
    color: "white",
    fontSize: 14,
  },

  unreadBadge: {
    backgroundColor: "red",
    borderRadius: 55,
    justifyContent: "center",
    alignItems: "center",
    width: 18,
    height: 18,
  },
  unreadText: {
    color: "white",
    fontSize: 11,
    fontWeight: "600",
  },
});
