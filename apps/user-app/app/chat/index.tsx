import React, { Fragment } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { AppText, Avatar, EmptyContent, Loader, OuterScreensHeader, ScrollViewContainer } from "@/components";
import { useScreenHeader } from "@/hooks/useScreenHeader";
import { useAppSelector, useDebouncedRouter, useStartChat } from "@/hooks";
import { useInfiniteScrollPaginate } from "@ui/hooks/useInfiniteScrollPaginate";
import { useGetInboxQuery } from "@/api";
import { useDayjs } from "@ui/lib/dayjs";
import { getFullName } from "@ui/utils/getFullName";

const Chat = () => {
  const router = useDebouncedRouter();
  useScreenHeader({
    header: <OuterScreensHeader title="Chats" description="See your latest conversations" />,
  });

  const user = useAppSelector(state => state.auth.user);
  const myUserId = useAppSelector(state => state.auth.user._id);
  const { items: inbox, pagination, isLoading } = useInfiniteScrollPaginate(useGetInboxQuery, { limit: 10 });

  const filteredInbox = inbox.filter(c => c.participants?.find(p => (p._id || p) !== myUserId));
  const { smartFormat } = useDayjs();

  const { goToChat } = useStartChat();

  return (
    <ScrollViewContainer contentContainerStyle={{ paddingVertical: 20, gap: 14, ...((!filteredInbox?.length || isLoading) && { flex: 1 }) }}>
      {isLoading ? (
        <Loader />
      ) : filteredInbox?.length ? (
        filteredInbox?.map((chat, index, arr) => {
          const otherUser = chat.participants.find(p => p._id !== myUserId);
          const unreadCount = chat.unreadCounts?.[myUserId] || 0;

          return (
            <Fragment key={index}>
              <TouchableOpacity
                onPress={() => {
                  goToChat({ conversationId: chat._id, data: chat });
                  router.push({
                    pathname: "/chat/details",
                    params: { conversationId: chat._id },
                  });
                }}
              >
                <View style={styles.chatRow}>
                  <View style={{ flex: 1, gap: 5, alignItems: "center", flexDirection: "row" }}>
                    <Avatar user={otherUser} style={{ height: 45, width: 45, borderColor: "#99a1af" }} />
                    <View style={{ flex: 1 }}>
                      <AppText style={[styles.name]} numberOfLines={1}>
                        {getFullName(otherUser)}
                      </AppText>

                      <AppText style={[styles.msg, unreadCount > 0 && { fontWeight: "600", color: "#00000095" }]} numberOfLines={1}>
                        {chat.lastMessage?.content}
                      </AppText>
                    </View>
                  </View>

                  <View style={{ alignItems: "flex-end", gap: 1 }}>
                    {unreadCount > 0 && (
                      <View style={styles.unreadBadge}>
                        <AppText style={styles.unreadText}>{unreadCount > 9 ? "9+" : unreadCount}</AppText>
                      </View>
                    )}
                    <AppText style={styles.time}>{chat.lastMessage?.createdAt ? smartFormat(chat.lastMessage?.createdAt) : "Tap to chat"}</AppText>
                  </View>
                </View>
              </TouchableOpacity>
              {index !== arr.length - 1 && <View style={styles.border} />}
            </Fragment>
          );
        })
      ) : (
        <EmptyContent heading="No Chats Here" description="No conversations found" />
      )}
    </ScrollViewContainer>
  );
};

export default Chat;

const styles = StyleSheet.create({
  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
  },
  border: { borderBottomColor: "#E5E7EB70", borderBottomWidth: 0.5, marginHorizontal: 4 },
  name: { fontSize: 16, fontWeight: "600", color: "#0F172A" },
  msg: { fontSize: 13, color: "#6B7280", marginTop: 2 },
  time: { fontSize: 12, color: "#6B728099", marginLeft: 10 },
  unreadBadge: {
    backgroundColor: "#47B0F3",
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
