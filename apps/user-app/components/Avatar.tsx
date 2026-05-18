import { ImageStyle, StyleSheet, View, ViewStyle } from "react-native";
import { Image } from "expo-image";
import { AppText } from "./StyledText";
import { getImageUrl } from "@/utils";
import { getFullName } from "@ui/utils/getFullName";
import { User } from "@/types";
import { memo } from "react";

interface Props {
  user: Partial<User>;
  style?: ImageStyle;
  initialsFontSize?: number;
  isActive?: boolean;
  showBadge?: boolean;
  badgeStyle?: ViewStyle;
}

function AvatarComponent({ badgeStyle, user, style, initialsFontSize = 16, isActive, showBadge }: Props) {
  const initials = getFullName(user)
    ?.split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return user?.img_url ? (
    <View style={{ position: "relative" }}>
      <Image source={{ uri: getImageUrl(user?.img_url) }} cachePolicy="memory-disk" contentFit="cover" style={[styles.profileImage, style]} />
      <View style={[styles.initialsCircle, style]}>
        <AppText style={[styles.initialsText, { fontSize: initialsFontSize }]}>{initials}</AppText>
      </View>
      {showBadge && <View style={[styles.activeDot, { backgroundColor: isActive ? "#00a63e" : "#d1d5dc" }, badgeStyle]} />}
    </View>
  ) : (
    <View style={[styles.initialsCircle, style]}>
      <AppText style={[styles.initialsText, { fontSize: initialsFontSize }]}>{initials}</AppText>
    </View>
  );
}

export const Avatar = memo(AvatarComponent, (prev, next) => {
  return (
    prev.user?.img_url === next.user?.img_url &&
    prev.user?._id === next.user?._id &&
    prev.isActive === next.isActive &&
    prev.showBadge === next.showBadge &&
    prev.initialsFontSize === next.initialsFontSize &&
    prev.style === next.style
  );
});

const styles = StyleSheet.create({
  profileImage: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: "white",
    backgroundColor: "transparent",
    position: "relative",
    zIndex: 1,
  },
  initialsCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: "white",
    backgroundColor: "rgba(216, 230, 230, 1)",
    alignItems: "center",
    justifyContent: "center",
    position: "absolute",
    zIndex: 0,
  },
  initialsText: { color: "#0F172A", fontWeight: "700" },
  activeDot: { position: "absolute", zIndex: 2, bottom: 0, right: 1, height: 13, width: 13, borderRadius: 55, borderWidth: 1.5, borderColor: "#F8FAFC" },
});
