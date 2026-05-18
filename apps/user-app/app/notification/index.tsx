import React, { useCallback, useState } from "react";
import { View, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from "react-native";
import { AppText } from "@/components/StyledText";
import { NOTIFICATION_EVENT_LOOKUP } from "@/constants/notification";
import { useDayjs } from "@ui/lib";
import { useAppDispatch, useAppSelector, useDebouncedRouter, useNotificationMarkAsRead, useScreenHeader, useUpdateRTKCache } from "@/hooks";
import { useInfiniteScrollPaginate } from "@ui/hooks/useInfiniteScrollPaginate";
import { useGetNotificationsQuery, useGetUnreadCountQuery, useMarkAllReadMutation } from "@/api";
import { callApi } from "@/utils";
import { updateUserReducer } from "@ui/store/slice";
import { OuterScreensHeader } from "@/components";

type FilterType = "unread" | "read";

export default function NotificationsScreen() {
  const { format, smartFormat } = useDayjs();
  const router = useDebouncedRouter();
  const [activeFilter, setActiveFilter] = useState<FilterType>("unread");

  const user = useAppSelector(state => state.auth.user);
  const lastReadAt = user?.notification?.lastReadAt;
  const dispatch = useAppDispatch();

  const {
    items: visibleItems,
    pagination,
    isLoading,
  } = useInfiniteScrollPaginate(
    useGetNotificationsQuery,
    {
      limit: 10,
      // @ts-ignore
      lastReadAt,
      status: activeFilter,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const { data, isLoading: unreadCountLoading } = useGetUnreadCountQuery({ lastReadAt });
  const [markAll, { isLoading: markAllReadLoading }] = useMarkAllReadMutation();
  const { updateCache } = useUpdateRTKCache();

  const markAllRead = async () => {
    await callApi(markAll, null, {}, userFromServer => {
      if (userFromServer) {
        dispatch(updateUserReducer(userFromServer));
        updateCache("getUnreadCount", { lastReadAt }, draft => {
          if (draft?.data?.unreadCount > 0) draft.data.unreadCount = 0;
        });
      }
    });
  };

  const unreadCount = data?.data?.unreadCount || 0;

  useScreenHeader({
    header: (
      <OuterScreensHeader
        title="Notifications"
        description={
          activeFilter === "read" ? "See your previous notifications here" : unreadCountLoading ? "Loading ..." : `You have ${unreadCount} unread notifications`
        }
      />
    ),
  });

  const { handleMarkRead } = useNotificationMarkAsRead();
  const handlePress = notification => {
    if (notification?.data?.appLink) {
      router.push(notification?.data?.appLink);
    }
    handleMarkRead(undefined, notification);
  };

  const renderItem = useCallback(
    ({ item }: { item: any }) => {
      const config = NOTIFICATION_EVENT_LOOKUP[item.event] || NOTIFICATION_EVENT_LOOKUP.default;
      const { IconFamily, iconName, color, bgColor } = config;

      const isRead = !item.read && activeFilter === "unread";

      return (
        <TouchableOpacity onPress={() => handlePress(item)} style={[styles.notificationCard, isRead && styles.unreadCard]}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
              <IconFamily name={iconName} size={20} color={color} />
            </View>

            <View style={styles.textColumn}>
              <View style={styles.titleRow}>
                <AppText style={styles.cardTitle}>{item.title}</AppText>
                {isRead && <View style={styles.unreadDot} />}
              </View>
              <AppText style={styles.cardSubtitle}>{item.message}</AppText>
              <AppText style={styles.timeLabel}>{smartFormat(item.createdAt)}</AppText>
            </View>

            <View style={styles.dateColumn}>
              <AppText style={styles.dateText}>{format(item.createdAt, "YYYY-MM-DD")}</AppText>
            </View>
          </View>
        </TouchableOpacity>
      );
    },
    [activeFilter]
  );

  return (
    <View style={styles.container}>
      <View style={styles.tabContainer}>
        <View style={styles.tabsLeft}>
          {(["unread", "read"] as FilterType[]).map(tab => (
            <TouchableOpacity key={tab} onPress={() => setActiveFilter(tab)} style={[styles.tabItem, activeFilter === tab && styles.activeTabItem]}>
              <AppText style={[styles.tabText, activeFilter === tab && styles.activeTabText]}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</AppText>
            </TouchableOpacity>
          ))}
        </View>

        {activeFilter === "unread" && visibleItems.length > 0 && (
          <TouchableOpacity style={styles.markAllBtn} onPress={markAllRead} disabled={markAllReadLoading}>
            {markAllReadLoading ? <ActivityIndicator size="small" color="#001C34" /> : <AppText style={styles.markAllText}>Mark all read</AppText>}
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={visibleItems}
        renderItem={renderItem}
        keyExtractor={item => item._id || item.id}
        contentContainerStyle={[styles.listPadding, visibleItems.length === 0 && { height: "100%" }]}
        onEndReached={() => {
          if (pagination.hasMore && !pagination.nextLoading) {
            pagination.loadMore();
          }
        }}
        onEndReachedThreshold={0.3}
        ListFooterComponent={pagination.nextLoading ? <ActivityIndicator style={styles.footerLoader} color="#0F172A" /> : null}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.centerFull}>
              <ActivityIndicator size="large" color="#0F172A" />
            </View>
          ) : (
            <View style={styles.emptyState}>
              <AppText style={styles.emptyText}>No {activeFilter} notifications found.</AppText>
            </View>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  tabContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tabsLeft: { flexDirection: "row" },
  tabItem: {
    paddingVertical: 14,
    marginRight: 24,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTabItem: { borderBottomColor: "#0F172A" },
  tabText: { fontSize: 14, fontWeight: "600", color: "#94A3B8" },
  activeTabText: { color: "#0F172A" },

  markAllBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  markAllText: {
    color: "#001C34",
    fontSize: 13,
    fontWeight: "700",
  },

  notificationCard: {
    backgroundColor: "#FFF",
    marginHorizontal: 16,
    marginTop: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  unreadCard: { borderColor: "#DBEAFE", backgroundColor: "#F0F7FF" },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#001C34" },
  cardHeader: { flexDirection: "row", alignItems: "flex-start" },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  textColumn: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: "700", color: "#0F172A" },
  cardSubtitle: { fontSize: 14, color: "#64748B", marginTop: 2 },
  timeLabel: { fontSize: 12, color: "#94A3B8", marginTop: 8 },
  dateColumn: { alignItems: "flex-end" },
  dateText: { fontSize: 12, color: "#94A3B8" },

  listPadding: { paddingBottom: 40 },
  centerFull: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyState: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyText: { color: "#94A3B8", fontSize: 15 },
  footerLoader: { marginVertical: 20 },
});
