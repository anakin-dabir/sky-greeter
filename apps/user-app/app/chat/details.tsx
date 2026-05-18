import { View, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { AppTextInput, Avatar, EmptyContent, Loader, MessageItem, OuterScreensHeader } from "@/components";
import { User } from "@/types";
import { getFullName } from "@ui/utils/getFullName";
import { useInfiniteScrollPaginate } from "@ui/hooks/useInfiniteScrollPaginate";
import { useGetMessagesQuery, useMarkReadMutation, useSendMessageMutation } from "@/api";
import { useActiveChat, useChatInput, useChatSender, useDebouncedMarkRead, useOptimisticMessages } from "@ui/hooks/chat/app";
import { useAppSelector, useUpdateRTKCache } from "@/hooks";
import { useDayjs } from "@ui/lib";
import { useGetConversation } from "@/hooks/chats/getConversation";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { useScreenHeader, useGradualAnimation } from "@/hooks";
import Animated, { LinearTransition } from "react-native-reanimated";
import { useCallback, useMemo } from "react";
import { handleStartCall } from "@/call/utils";

const ChatDetails = () => {
  const { conversationId: id } = useLocalSearchParams();
  const myUserId = useAppSelector(state => state.auth.user._id);

  const { conversation, conversationId, externalLoading, lastMessage, otherUser, unreadCounts } = useGetConversation({ id: id as string });

  const { isOtherUserActive, isTyping, emitTyping } = useActiveChat({
    conversationId,
    otherUserId: otherUser?._id,
    skip: externalLoading || !otherUser,
  });
  useScreenHeader({
    header: (
      <OuterScreensHeader
        title={getFullName(otherUser)}
        description={isTyping ? "Typing..." : otherUser?.role}
        startComponent={<Avatar user={otherUser as Partial<User>} showBadge isActive={isOtherUserActive} />}
        rightComponent={
          <TouchableOpacity style={styles.iconBtn} onPress={() => handleStartCall(otherUser)}>
            <Image source={require("@/assets/icons/phone.png")} style={styles.iconImg} resizeMode="contain" />
          </TouchableOpacity>
        }
      />
    ),
  });
  const { fakeView } = useGradualAnimation();

  const { isSameDay } = useDayjs();

  const { items, pagination, isLoading } = useInfiniteScrollPaginate(
    useGetMessagesQuery,
    // @ts-ignore
    { limit: 20, conversation: conversationId },
    { skip: externalLoading }
  );
  const messages = useOptimisticMessages(items, conversationId);

  const [sendMessage] = useSendMessageMutation();
  const [markRead] = useMarkReadMutation();

  const { updateCache } = useUpdateRTKCache();

  useDebouncedMarkRead({
    skip: !lastMessage || externalLoading || !unreadCounts?.[myUserId],
    fn: markRead,
    conversationId,
    myUserId,
    messages,
    updateCacheCallback: () => {
      const update = { _id: conversationId, unreadCounts: { [myUserId]: 0 } };
      updateCache("getInbox", {}, { update });
      updateCache("getConversationById", { conversationId }, { update });
    },
  });

  const { sendMessage: handleSendMessage } = useChatSender({
    fn: sendMessage,
    conversationId,
    myUserId,
    targetUserId: otherUser?._id,
    updateCacheFn: data => {
      updateCache("getMessages", { conversation: conversationId }, { idempotentPrepend: data });
      if (!lastMessage) {
        updateCache("getInbox", {}, { idempotentPrepend: { ...conversation, lastMessage: data } });
        updateCache("getConversationById", { conversationId }, { update: { _id: conversationId, lastMessage: data } });
      } else updateCache("getInbox", {}, { updateAndReorder: { _id: conversationId, lastMessage: data } });
    },
  });

  const { text, handleInputChange, handleSend, handleKeyPress } = useChatInput({
    emitTyping,
    sendMessage: handleSendMessage,
  });

  const displayMessages = useMemo(() => {
    if (pagination.hasMore) {
      return [...messages, { _id: "LOADING_INDICATOR", type: "loader" }];
    }
    return messages;
  }, [messages, pagination.hasMore]);

  const renderItem = useCallback(
    ({ item, index }) => {
      if (item.type === "loader") {
        return (
          <View style={{ paddingVertical: 17, alignItems: "center", width: "100%" }}>
            <Loader size="small" />
          </View>
        );
      }

      const olderMsg = displayMessages[index + 1];
      const newerMsg = displayMessages[index - 1];

      const isMe = item.sender === myUserId;
      let showAvatar = !isMe;

      if (showAvatar && newerMsg && newerMsg.type !== "loader") {
        const newerSender = newerMsg.sender?._id || newerMsg.sender;
        const currentSender = item.sender?._id || item.sender;
        if (newerSender === currentSender) {
          showAvatar = false;
        }
      }

      let showDateHeader = false;
      if (!olderMsg || olderMsg.type === "loader") {
        showDateHeader = !pagination.hasMore;
      } else {
        showDateHeader = !isSameDay(item.createdAt, olderMsg.createdAt);
      }

      return (
        <MessageItem
          item={item}
          isMe={isMe}
          showAvatar={showAvatar}
          showDateHeader={showDateHeader}
          otherUser={otherUser}
          isOtherUserActive={isOtherUserActive}
          handleSendMessage={handleSendMessage}
        />
      );
    },
    [displayMessages, myUserId, otherUser, isOtherUserActive, pagination.hasMore]
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#F8FAFC", paddingTop: 1 }}>
      {externalLoading || isLoading ? (
        <Loader />
      ) : (
        <>
          {messages?.length ? (
            <>
              <Animated.FlatList
                keyboardShouldPersistTaps="handled"
                onEndReached={() => {
                  if (pagination.hasMore) {
                    pagination.loadMore();
                  }
                }}
                onEndReachedThreshold={0.1}
                maintainVisibleContentPosition={{
                  minIndexForVisible: 0,
                  autoscrollToTopThreshold: 10,
                }}
                layout={LinearTransition.duration(1).damping(0).stiffness(0)}
                data={displayMessages}
                inverted={true}
                keyExtractor={item => item._id || item.tempId || Math.random().toString()}
                contentContainerStyle={{
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  gap: 4,
                }}
                initialNumToRender={15}
                maxToRenderPerBatch={10}
                windowSize={10}
                removeClippedSubviews={true}
                renderItem={renderItem}
              />
            </>
          ) : (
            <EmptyContent heading="No Messages" description="You currently don't have any chat" />
          )}
          <Animated.View style={fakeView} />
          <KeyboardStickyView>
            <View style={[styles.inputRow]}>
              <View style={styles.inputBox}>
                <AppTextInput
                  placeholder="Type your message"
                  value={text}
                  onChangeText={handleInputChange}
                  style={styles.input}
                  placeholderTextColor="#9CA3AF"
                />
              </View>

              <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
                <Image source={require("@/assets/icons/send-message.png")} style={{ width: 20, height: 20, tintColor: "white" }} />
              </TouchableOpacity>
            </View>
          </KeyboardStickyView>
        </>
      )}
    </View>
  );
};

export default ChatDetails;

const styles = StyleSheet.create({
  headerContainer: {
    position: "relative",
    backgroundColor: "#001a24f1",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: "hidden",
    paddingBottom: 40,
    paddingTop: 25,
  },
  headerContent: { paddingHorizontal: 20, paddingTop: 50 },
  bgImage: { position: "absolute", width: "100%", height: "100%" },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  flightInfo: { flexDirection: "row", alignItems: "center" },
  backBtn: { marginRight: 8 },
  backIcon: { width: 15, height: 15, tintColor: "#fff" },
  backIconContainer: {
    backgroundColor: "rgba(255,255,255,0.15)",
    padding: 14,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  userInfo: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 48, height: 48, borderRadius: 10 },
  name: { color: "white", fontWeight: "600", fontSize: 16, marginLeft: 10 },
  status: { color: "#4CAF50", fontSize: 12, marginLeft: 10 },
  typing: { marginTop: 6, fontSize: 12, color: "#6B7280", textAlign: "left" },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderColor: "#E5E7EB",
    backgroundColor: "white",
    gap: 10,
    paddingVertical: 10,
  },
  inputBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 25,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#F9FAFB",
  },
  uploadIcon: { width: 20, height: 20, marginRight: 8 },
  input: { flex: 1, fontSize: 14, color: "black" },
  sendBtn: {
    backgroundColor: "#001a24f1",
    padding: 12,
    borderRadius: 15,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  iconImg: { width: 15, height: 15, tintColor: "#ffff" },
});
