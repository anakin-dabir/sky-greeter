import React, { memo } from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "../StyledText";
import { useDayjs } from "@ui/lib";
import { DATE_FORMATS } from "@config/index";
import { Avatar } from "../Avatar";

const MessageItemComponent = ({ item, isMe, showAvatar, showDateHeader, otherUser, isOtherUserActive, handleSendMessage }) => {
  const { format } = useDayjs();

  return (
    <View style={styles.container}>
      {showDateHeader && <AppText style={styles.dateHeader}>{format(item.createdAt, DATE_FORMATS.INFO)}</AppText>}

      <View style={[styles.messageRow, { justifyContent: isMe ? "flex-end" : "flex-start" }]}>
        {!isMe &&
          (showAvatar ? (
            <Avatar user={otherUser} showBadge isActive={isOtherUserActive} style={styles.msgAvatar} initialsFontSize={12} badgeStyle={styles.badge} />
          ) : (
            <View style={styles.msgAvatar} />
          ))}

        {isMe && item.status === "failed" && (
          <TouchableOpacity onPress={() => item?.tempId && handleSendMessage(item.content, item.tempId)} style={{ alignSelf: "center", marginRight: 5 }}>
            <Ionicons name="refresh" size={20} color="gray" />
          </TouchableOpacity>
        )}

        <View style={[isMe ? styles.userBubble : styles.otherBubble, isMe ? styles.rightFlat : styles.leftFlat, { gap: 2 }]}>
          <AppText style={isMe ? styles.userText : styles.otherText}>{item.content}</AppText>
          <View>
            <AppText style={[isMe ? styles.userText : styles.otherText, { fontSize: 9, alignSelf: "flex-end" }]}>
              {isMe ? (
                <AppText style={{ alignItems: "center" }}>
                  {format(item.createdAt, DATE_FORMATS.TIME)} {item.status === "pending" && <Ionicons name="time-outline" size={10} color="white" />}
                  {item.status === "failed" && <Ionicons name="warning-outline" size={10} color="rgba(255, 70, 10, 1)" />}
                  {!item.tempId && !item.status && <Ionicons name="checkmark" size={10} color="white" />}
                </AppText>
              ) : (
                format(item.createdAt, DATE_FORMATS.TIME)
              )}
            </AppText>
          </View>
        </View>
      </View>
    </View>
  );
};

export const MessageItem = memo(MessageItemComponent, (prev, next) => {
  return (
    prev.item._id === next.item._id &&
    prev.item.status === next.item.status &&
    prev.showAvatar === next.showAvatar &&
    prev.showDateHeader === next.showDateHeader &&
    prev.isOtherUserActive === next.isOtherUserActive &&
    prev.otherUser?.img_url === next.otherUser?.img_url
  );
});

const styles = StyleSheet.create({
  container: { gap: 6 },
  dateHeader: {
    alignSelf: "center",
    backgroundColor: "white",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 55,
    borderWidth: 1,
    borderColor: "#6B728020",
    fontSize: 13,
  },
  badge: { height: 11, width: 11, bottom: 1 },
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
  },
  userBubble: {
    backgroundColor: "#002B36",
    padding: 12,
    borderRadius: 14,
    maxWidth: "80%",
  },
  userText: { color: "white", fontSize: 14 },
  otherBubble: {
    backgroundColor: "#ECEFF1",
    padding: 12,
    borderRadius: 14,
    maxWidth: "80%",
  },
  otherText: { color: "#111827", fontSize: 14 },
  rightFlat: { borderBottomRightRadius: 0 },
  leftFlat: { borderBottomLeftRadius: 0 },
  msgAvatar: { width: 32, height: 32 },
  msgTime: {
    fontSize: 10,
    color: "#9CA3AF",
    marginTop: 2,
    marginBottom: 6,
  },
});
