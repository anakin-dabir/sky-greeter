import { useGetInboxQuery } from "@/api";
import { useAppSelector, useDebouncedRouter } from "@/hooks";
import { Image } from "expo-image";
import React, { useMemo } from "react";
import { View } from "react-native";
import { TouchableOpacity } from "react-native";
import { AppText } from "../StyledText";
import { headerIconButtonsStyles } from "@/styles";

export function ChatButtonWithBadge() {
  const debouncedRouter = useDebouncedRouter();

  const user = useAppSelector(state => state.auth.user);
  const myUserId = user._id;
  const { data: inbox, isLoading: messagesLoading } = useGetInboxQuery({ limit: 10 });
  // @ts-ignore
  const inboxMessages = inbox?.data || [];
  const filteredInbox = inboxMessages.filter(c => c.participants?.find(p => (p._id || p) !== myUserId));
  const unreadCount = useMemo(() => {
    return filteredInbox.reduce((acc, c) => acc + (c.unreadCounts?.[myUserId] || 0), 0);
  }, [filteredInbox, myUserId]);

  return (
    <TouchableOpacity style={{ position: "relative" }} onPress={() => debouncedRouter.push("/chat")} activeOpacity={0.7}>
      <Image source={require("@/assets/icons/chat.png")} style={headerIconButtonsStyles.icon} />
      {unreadCount > 0 && (
        <View style={headerIconButtonsStyles.unreadBadge}>
          <AppText style={headerIconButtonsStyles.unreadText}>{unreadCount > 9 ? "9+" : unreadCount}</AppText>
        </View>
      )}
    </TouchableOpacity>
  );
}
