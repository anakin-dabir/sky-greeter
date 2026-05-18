import { useGetUnreadCountQuery } from "@/api";
import { useAppSelector, useDebouncedRouter } from "@/hooks";
import { Image } from "expo-image";
import React from "react";
import { View } from "react-native";
import { TouchableOpacity } from "react-native";
import { AppText } from "../StyledText";
import { headerIconButtonsStyles } from "@/styles";

export function NotificationButtonWithBadge() {
  const debouncedRouter = useDebouncedRouter();

  const user = useAppSelector(state => state.auth.user);
  const lastReadAt = user?.notification?.lastReadAt;
  const { data } = useGetUnreadCountQuery({ lastReadAt });

  const unreadCount = data?.data?.unreadCount || 0;

  return (
    <TouchableOpacity style={{ position: "relative" }} onPress={() => debouncedRouter.push("/notification")} activeOpacity={0.7}>
      <Image source={require("@/assets/icons/bell.png")} style={[headerIconButtonsStyles.icon, { marginLeft: 14 }]} />
      {unreadCount > 0 && (
        <View style={headerIconButtonsStyles.unreadBadge}>
          <AppText style={headerIconButtonsStyles.unreadText}>{unreadCount > 9 ? "9+" : unreadCount}</AppText>
        </View>
      )}
    </TouchableOpacity>
  );
}
