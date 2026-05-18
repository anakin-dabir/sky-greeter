import { TouchableOpacity, View } from "react-native";
import { AppText } from "./StyledText";
import { Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DATE_FORMATS } from "@config/config/time.config";
import { BOOKING_STATUSES, INTERNAL_BOOKING_STATUSES } from "@config/config/booking.config";
import { useDayjs } from "@ui/lib/dayjs";
import { StyleSheet } from "react-native";
import { StatusChip } from "./StatusChip";
import { ShowChildren } from "@ui/components/ShowChildren";
import { getFullName } from "@ui/utils/getFullName";
import { useRole } from "@/hooks/useRole";
import { RoleGate } from "./RoleGate";
import { Avatar } from "./Avatar";
import { useAssignmentAction, useDebouncedRouter, useStartChat, useUpdateRTKCache } from "@/hooks";
import { BookingCard as BookingCardType } from "@/types";
import { buttonStyles } from "@/styles/button";
import { useRequestCancellationMutation } from "@/api";
import { callApi } from "@/utils";

export function BookingCard({ item, queryArgs }: { item: BookingCardType; queryArgs: any }) {
  const router = useDebouncedRouter();

  const cancellationRequested = item?.cancellation?.requested;
  const { format } = useDayjs();
  const { isConcierge } = useRole();

  function viewBookings() {
    router.push({
      pathname: "/bookingDetails/details",
      params: { bookingId: item._id, queryArgs },
    });
  }

  const { assignmentAction, assignmentLoading, lock } = useAssignmentAction({ bookingId: item._id, queryArgs });
  const { updateCache } = useUpdateRTKCache();
  const [requestCancellation, { isLoading }] = useRequestCancellationMutation();
  async function request() {
    await callApi(
      requestCancellation,
      { bookingId: item._id },
      {
        success: "Booking cancellation requested successfully!",
        error: "Failed to request cancellation",
      },
      data => {
        updateCache("getBookings", queryArgs, { update: data });
      }
    );
  }

  const { start, isChartStartLoading } = useStartChat();

  return (
    <View style={[styles.bookingCard]}>
      <View style={styles.cardHeaderRow}>
        <RoleGate allowed="CUSTOMER">
          <AppText style={styles.bookingAirport}>{item.flight.airport.name}</AppText>
        </RoleGate>

        <RoleGate allowed="CONCIERGE">
          <View style={{ flex: 1, flexDirection: "row", justifyContent: "space-between" }}>
            <AppText style={styles.serviceType}>{item?.serviceType}</AppText>
            <AppText style={styles.serviceType}>$ {item?.price?.basePrice?.toLocaleString()}</AppText>
          </View>
        </RoleGate>
      </View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <StatusChip status={isConcierge ? item?.subStatus : item.status} />

        <RoleGate allowed="CUSTOMER">
          <ShowChildren ef={item.status === BOOKING_STATUSES.COMPLETED && item?.reviews?.userReview}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {[...Array(5)].map((_, i) => (
                <Image
                  key={i}
                  source={require("@/assets/icons/star.png")}
                  style={{
                    width: 16,
                    height: 16,
                    tintColor: i < item?.reviews?.userReview ? "#FACC15" : "#CBD5E1",
                    marginLeft: 2,
                  }}
                  resizeMode="contain"
                />
              ))}
            </View>
          </ShowChildren>
        </RoleGate>
      </View>
      <View style={styles.cardRow}>
        <View style={styles.cardLeft}>
          <View style={[styles.metaRow, { justifyContent: "space-between", alignItems: "center" }]}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Image source={require("@/assets/icons/calendar.png")} style={styles.metaIcon} />
              <AppText style={styles.metaText}>{format(item.flight.dateTime, DATE_FORMATS.INFO)}</AppText>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Image source={require("@/assets/icons/time.png")} style={[styles.metaIcon, { marginRight: 4 }]} />
              <AppText style={styles.timeText}>{format(item.flight.dateTime, DATE_FORMATS.TIME)}</AppText>
            </View>
          </View>
          <View style={styles.metaRow}>
            <Ionicons name="airplane-outline" size={15} style={styles.airlineIcon} />
            <AppText style={styles.metaText}>{isConcierge ? item.flight.airport.name : item.flight.airline}</AppText>
          </View>

          <RoleGate allowed="CONCIERGE">
            <View style={{ marginTop: 8, flex: 1, flexDirection: "row", justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", gap: 4, alignItems: "center" }}>
                <Avatar user={item?.user!} style={{ height: 30, width: 30 }} initialsFontSize={12} />
                <AppText style={{ fontWeight: "600" }}>{getFullName(item?.user!)} </AppText>
              </View>

              <ShowChildren ef={item.status === BOOKING_STATUSES.ACTIVE}>
                <TouchableOpacity
                  onPress={() => {
                    // @ts-ignore
                    if (item?.user?._id) {
                      // @ts-ignore
                      start({ targetUserId: item.user._id });
                    }
                  }}
                  style={{
                    gap: 2,
                    flexDirection: "row",
                    alignItems: "center",
                    borderWidth: 1,
                    borderColor: "#E2E8F0",
                    borderRadius: 10,
                    paddingHorizontal: 6,
                  }}
                >
                  <Ionicons name="chatbox-ellipses-outline" size={14} color="#6B7280" />
                  <AppText style={styles.metaText}>{isChartStartLoading ? "Starting..." : "Chat"}</AppText>
                </TouchableOpacity>
              </ShowChildren>
            </View>
          </RoleGate>

          <RoleGate allowed="CUSTOMER">
            <View style={{ flex: 1, justifyContent: "space-between", alignItems: "center", flexDirection: "row" }}>
              <AppText style={styles.bookingInfo}>Concierge: {item?.concierge ? getFullName(item?.concierge) : "Not Assigned"}</AppText>
              <ShowChildren ef={item.status === BOOKING_STATUSES.ACTIVE && item?.concierge}>
                <TouchableOpacity
                  onPress={() => {
                    // @ts-ignore
                    if (item?.concierge?._id) {
                      // @ts-ignore
                      start({ targetUserId: item.concierge._id });
                    }
                  }}
                  style={{ gap: 2, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 10, padding: 6 }}
                >
                  <Ionicons name="chatbox-ellipses-outline" size={14} color="#6B7280" />
                  <AppText style={styles.metaText}>{isChartStartLoading ? "Starting..." : "Chat"}</AppText>
                </TouchableOpacity>
              </ShowChildren>
            </View>
          </RoleGate>
        </View>
      </View>

      <View style={styles.cardActionsRow}>
        <RoleGate allowed="CUSTOMER">
          {item.status === BOOKING_STATUSES.COMPLETED ? (
            <TouchableOpacity
              style={buttonStyles.actionBtnPrimary}
              onPress={() => {
                router.push({
                  pathname: "/bookingDetails/receipt",
                  params: { bookingId: item._id },
                });
              }}
            >
              <AppText style={buttonStyles.actionBtnPrimaryText}>View Receipt</AppText>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={buttonStyles.viewBtn} onPress={viewBookings}>
              <AppText style={buttonStyles.viewBtnText}>View Details</AppText>
            </TouchableOpacity>
          )}

          {/* <ShowChildren ef={item.status === BOOKING_STATUSES.COMPLETED && !item?.reviews?.userReview}>
            <TouchableOpacity style={buttonStyles.actionBtnPrimary}>
              <AppText style={buttonStyles.actionBtnPrimaryText}>Rate Concierge</AppText>
            </TouchableOpacity>
          </ShowChildren> */}

          <ShowChildren ef={item.status === BOOKING_STATUSES.PENDING}>
            <TouchableOpacity
              onPress={request}
              disabled={isLoading || cancellationRequested}
              style={[buttonStyles.actionBtnSecondary, cancellationRequested && buttonStyles.actionBtnDisabled]}
            >
              <AppText style={buttonStyles.actionBtnSecondaryText}>{cancellationRequested ? "Cancellation Requested!" : "Request Cancellation"}</AppText>
            </TouchableOpacity>
          </ShowChildren>
        </RoleGate>

        <RoleGate allowed="CONCIERGE">
          <TouchableOpacity style={buttonStyles.viewBtn} onPress={viewBookings}>
            <AppText style={buttonStyles.viewBtnText}>View Details</AppText>
          </TouchableOpacity>
          <ShowChildren ef={item.subStatus === INTERNAL_BOOKING_STATUSES.ASSIGNMENT_PROGRESS}>
            <TouchableOpacity style={buttonStyles.actionBtnSuccess} onPress={() => assignmentAction("accept")} disabled={lock || assignmentLoading("accept")}>
              <AppText style={buttonStyles.actionBtnSuccessText}>{assignmentLoading("accept") ? "Accepting..." : "Accept"}</AppText>
            </TouchableOpacity>
            <TouchableOpacity style={buttonStyles.actionBtnReject} onPress={() => assignmentAction("reject")} disabled={lock || assignmentLoading("reject")}>
              <AppText style={buttonStyles.actionBtnRejectText}>{assignmentLoading("reject") ? "Rejecting..." : "Reject"}</AppText>
            </TouchableOpacity>
          </ShowChildren>

          <ShowChildren ef={item.subStatus === INTERNAL_BOOKING_STATUSES.ACTIVE}>
            <TouchableOpacity
              style={buttonStyles.actionBtnPrimary}
              onPress={() => assignmentAction("complete")}
              disabled={lock || assignmentLoading("complete")}
            >
              <AppText style={buttonStyles.actionBtnPrimaryText}>{assignmentLoading("complete") ? "Marking As Complete..." : "Mark As Complete"}</AppText>
            </TouchableOpacity>
          </ShowChildren>
        </RoleGate>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  /* booking card */
  bookingCard: { borderRadius: 10, padding: 12, gap: 10, borderWidth: 1, borderColor: "#E2E8F0", backgroundColor: "white" },
  bookingCardConfirmed: { backgroundColor: "#F1F5F9" },
  bookingCardPending: { backgroundColor: "white" },
  bookingCardCancelled: { backgroundColor: "white" },

  cardHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  bookingAirport: { fontSize: 16, fontWeight: "700", color: "#0F172A", flex: 1 },
  serviceType: { fontSize: 16, fontWeight: "700", color: "#0F172A" },

  statusTag: { width: 100, paddingVertical: 3, paddingHorizontal: 8, borderWidth: 1, borderRadius: 10, borderColor: "#E2E8F0" },

  cardRow: { flexDirection: "row", marginTop: 8, alignItems: "center" },
  cardLeft: { flex: 1, gap: 10 },
  metaRow: { flexDirection: "row", alignItems: "center" },
  metaIcon: { width: 14, height: 14, tintColor: "#6B7280", marginRight: 8 },
  airlineIcon: { color: "#6B7280", marginRight: 8 },
  metaText: { color: "#6B7280", fontSize: 13 },
  bookingInfo: { color: "#344256", fontSize: 13 },

  cardRight: { alignItems: "flex-end", minWidth: 60 },
  timeText: { color: "#6B7280" },

  /* action rows */
  cardActionsRow: { gap: 10 },
});
