import React, { useMemo } from "react";
import { View, StyleSheet, TouchableOpacity, Image } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { AppText, Loader, OuterScreensHeader, ScrollViewContainer, StatusChip } from "@/components";
import { useGetBookingByIdQuery } from "@/api";
import { useScreenHeader } from "@/hooks/useScreenHeader";
import { useRole } from "@/hooks/useRole";
import { Booking } from "@/types";
import { useDayjs } from "@ui/lib/dayjs";
import { DATE_FORMATS } from "@config/config/time.config";
import { capitalizeFirst } from "@ui/utils/capitalizeFirst";
import { RoleGate } from "@/components/RoleGate";
import { getFullName } from "@ui/utils/getFullName";
import { ShowChildren } from "@ui/components/ShowChildren";
import { Ionicons } from "@expo/vector-icons";
import { useAssignmentAction, useStartChat } from "@/hooks";
import { BOOKING_STATUSES, INTERNAL_BOOKING_STATUSES } from "@config/config/booking.config";
import { locationTagStyles, buttonStyles } from "@/styles";

const Details = () => {
  const router = useRouter();
  const { bookingId, queryArgs } = useLocalSearchParams();
  const { isConcierge } = useRole();
  const { format } = useDayjs();

  const localQueryArgs = useMemo(
    () => ({ id: bookingId, populate: [`${isConcierge ? "user" : "concierge"}:_id,firstName,lastName,img_url,email,phone`] }),
    [bookingId, isConcierge]
  );
  const { data, isLoading, isFetching } = useGetBookingByIdQuery(localQueryArgs, { skip: !bookingId });
  const item = (data?.data || {}) as Booking;

  const { assignmentAction, assignmentLoading, lock } = useAssignmentAction({ bookingId: bookingId as string, queryArgs, localQueryArgs });

  useScreenHeader({
    header: (
      <OuterScreensHeader
        title="Flight Details"
        description="Here's a detail of your booking activity"
        bottomContent={
          <ShowChildren ef={item?.status === BOOKING_STATUSES.ACTIVE || (isConcierge && item?.status === BOOKING_STATUSES.PENDING)}>
            <TouchableOpacity
              disabled={isLoading || isFetching || !item?.flight?.airport}
              style={[locationTagStyles.locationTag, locationTagStyles.locationSuccessTag]}
              onPress={() =>
                router.push({
                  pathname: "/bookingDetails/map",
                  params: {
                    bookingId,
                    airport: JSON.stringify(item?.flight?.airport),
                    otherUserDetails: isConcierge ? JSON.stringify(item?.user) : JSON.stringify(item?.concierge),
                  },
                })
              }
            >
              <Image source={require("@/assets/icons/location.png")} style={locationTagStyles.locationIcon} />
              <AppText style={locationTagStyles.locationText}>View on Map</AppText>
            </TouchableOpacity>
          </ShowChildren>
        }
      />
    ),
  });

  const { start, isChartStartLoading } = useStartChat();

  return (
    <ScrollViewContainer keyboardOffset={0} contentContainerStyle={[{ paddingVertical: 20, gap: 20 }, (isLoading || isFetching) && styles.container]}>
      {isLoading || isFetching ? (
        <Loader />
      ) : (
        <>
          <View style={styles.card}>
            <AppText style={styles.cardTitle}>Flight Information</AppText>

            <View style={{ gap: 10 }}>
              <AppText style={styles.location}>{item.flight.airport.name}</AppText>
              <View style={{ flexDirection: "row" }}>
                <StatusChip status={isConcierge ? item.subStatus : item.status} />
                <View style={{ flex: 1 }} />
              </View>
            </View>

            <View style={{ gap: 10 }}>
              <View style={[styles.metaRow, { justifyContent: "space-between", alignItems: "center" }]}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Image source={require("@/assets/icons/calendar.png")} style={styles.metaIcon} />
                  <AppText style={styles.metaText}>{format(item.flight.dateTime, DATE_FORMATS.GLOBAL)}</AppText>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Image source={require("@/assets/icons/time.png")} style={[styles.metaIcon, { marginRight: 4 }]} />
                  <AppText style={styles.timeText}>{format(item.flight.dateTime, DATE_FORMATS.TIME)}</AppText>
                </View>
              </View>

              <View style={styles.metaRow}>
                <Image source={require("@/assets/icons/plane-2.png")} style={styles.metaIcon} />
                <AppText style={styles.metaText}>{item.flight.airline}</AppText>
              </View>

              <View style={styles.metaRow}>
                <Image source={require("@/assets/icons/location.png")} style={styles.metaIcon} />
                <AppText style={styles.metaText}>{item.flight.airport.city}</AppText>
              </View>
            </View>

            <RoleGate allowed="CONCIERGE">
              <View style={{ gap: 10, marginTop: 10 }}>
                <ShowChildren ef={item.status === BOOKING_STATUSES.ACTIVE && item.subStatus === INTERNAL_BOOKING_STATUSES.ACTIVE}>
                  <TouchableOpacity
                    disabled={lock || assignmentLoading("cancel")}
                    onPress={() => assignmentAction("cancel")}
                    style={buttonStyles.actionBtnReject}
                  >
                    <AppText style={buttonStyles.actionBtnRejectText}>{assignmentLoading("cancel") ? "Cancelling..." : "Cancel"}</AppText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    disabled={lock || assignmentLoading("complete")}
                    onPress={() => assignmentAction("complete")}
                    style={buttonStyles.actionBtnPrimary}
                  >
                    <AppText style={buttonStyles.actionBtnPrimaryText}>{assignmentLoading("complete") ? "Marking As Complete..." : "Mark As Complete"}</AppText>
                  </TouchableOpacity>
                </ShowChildren>

                <ShowChildren ef={item.status === BOOKING_STATUSES.PENDING && item.subStatus === INTERNAL_BOOKING_STATUSES.ASSIGNMENT_PROGRESS}>
                  <TouchableOpacity
                    disabled={lock || assignmentLoading("reject")}
                    onPress={() => assignmentAction("reject")}
                    style={buttonStyles.actionBtnReject}
                  >
                    <AppText style={buttonStyles.actionBtnRejectText}>{assignmentLoading("reject") ? "Rejecting..." : "Reject Assignment"}</AppText>
                  </TouchableOpacity>
                  <TouchableOpacity
                    disabled={lock || assignmentLoading("accept")}
                    onPress={() => assignmentAction("accept")}
                    style={buttonStyles.actionBtnSuccess}
                  >
                    <AppText style={buttonStyles.actionBtnSuccessText}>{assignmentLoading("accept") ? "Accepting..." : "Accept Assignment"}</AppText>
                  </TouchableOpacity>
                </ShowChildren>
              </View>
            </RoleGate>
          </View>

          {/* ===== Service Information ===== */}
          <View style={styles.card}>
            <AppText style={styles.cardTitle}>Service Information</AppText>
            <AppText style={styles.serviceTitle}>Service Type</AppText>
            <View style={{ flexDirection: "row" }}>
              <View style={[styles.metaRow, { borderWidth: 1, padding: 8, backgroundColor: "#001A2433", borderRadius: 10 }]}>
                <Image source={require("@/assets/icons/plane-dept.png")} style={[styles.metaIcon, { tintColor: "#001C34" }]} />
                <AppText style={[styles.metaText, { fontWeight: "600", color: "#001C34" }]}>{capitalizeFirst(item.reservationType)}</AppText>
              </View>
              <View style={{ flex: 1 }} />
            </View>

            <View>
              <AppText style={styles.labelText}>Total Amount</AppText>
              <AppText style={[styles.metaText, { fontSize: 16, fontWeight: "700", color: "#001C34" }]}>$ {item.price?.basePrice?.toLocaleString()}</AppText>
            </View>

            <RoleGate allowed="CUSTOMER">
              <ShowChildren ef={item?.concierge}>
                <AppText style={styles.labelText}>Assigned Concierge:</AppText>
                <AppText style={styles.metaText}>{getFullName(item?.concierge)}</AppText>
                <ShowChildren ef={item?.status === BOOKING_STATUSES.ACTIVE}>
                  <View style={{ gap: 10, marginTop: 10 }}>
                    <TouchableOpacity
                      onPress={() => {
                        // @ts-ignore
                        if (item?.concierge?._id) {
                          // @ts-ignore
                          start({ targetUserId: item.concierge._id });
                        }
                      }}
                      style={buttonStyles.actionBtnPrimary}
                    >
                      <Ionicons name="chatbox-ellipses-outline" size={16} color="white" />
                      <AppText style={buttonStyles.actionBtnPrimaryText}>{isChartStartLoading ? "Starting Chat..." : "Chat With Concierge"}</AppText>
                    </TouchableOpacity>
                  </View>
                </ShowChildren>
              </ShowChildren>
            </RoleGate>
          </View>
          {/* ===== Passenger Information ===== */}
          <View style={styles.card}>
            <AppText style={styles.cardTitle}>Passenger Information</AppText>
            <AppText style={styles.metaText}>
              <AppText style={styles.labelText}>Name: </AppText> {getFullName(item.passenger)}
            </AppText>
            <AppText style={styles.metaText}>
              <AppText style={styles.labelText}>Email: </AppText> {item.passenger.email}
            </AppText>
            <ShowChildren ef={item.passenger?.phoneNo}>
              <AppText style={styles.metaText}>
                <AppText style={styles.labelText}>Phone: </AppText> {item.passenger?.phoneNo}
              </AppText>
            </ShowChildren>

            <ShowChildren ef={item.passenger?.note}>
              <AppText style={styles.metaText}>
                <AppText style={styles.labelText}>Note: </AppText> {item.passenger?.note}
              </AppText>
            </ShowChildren>

            <RoleGate allowed="CONCIERGE">
              <ShowChildren ef={item?.status === BOOKING_STATUSES.ACTIVE}>
                <View style={{ gap: 10, marginTop: 10 }}>
                  {/* <TouchableOpacity style={buttonStyles.viewBtn}>
                  <Ionicons name="call-outline" size={16} color="black" />
                  <AppText style={buttonStyles.viewBtnText}>Call Customer</AppText>
                </TouchableOpacity> */}
                  <TouchableOpacity
                    onPress={() => {
                      // @ts-ignore
                      if (item?.user?._id) {
                        // @ts-ignore
                        start({ targetUserId: item.user._id });
                      }
                    }}
                    style={buttonStyles.actionBtnPrimary}
                  >
                    <Ionicons name="chatbox-ellipses-outline" size={16} color="white" />
                    <AppText style={buttonStyles.actionBtnPrimaryText}>{isChartStartLoading ? "Starting Chat..." : "Chat With Customer"}</AppText>
                  </TouchableOpacity>
                </View>
              </ShowChildren>
            </RoleGate>
          </View>

          {/* ===== Booking Information ===== */}
          <View style={styles.card}>
            <AppText style={styles.cardTitle}>Booking Information</AppText>
            <AppText style={styles.metaText}>
              <AppText style={styles.labelText}>Date: </AppText> {format(item.createdAt, DATE_FORMATS.GLOBAL)}
            </AppText>
            <AppText style={styles.metaText}>
              <AppText style={styles.labelText}>Booking ID: </AppText> {item._id}
            </AppText>
          </View>
        </>
      )}
    </ScrollViewContainer>
  );
};

export default Details;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC", alignItems: "center", justifyContent: "center" },

  card: {
    backgroundColor: "white",
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 10,
  },
  cardTitle: { fontWeight: "700", color: "#0F172A", fontSize: 18, paddingBottom: 6, borderBottomWidth: 1, borderBottomColor: "#E2E8F0" },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  serviceTitle: { color: "#344256", fontSize: 18, paddingBottom: 6 },
  location: { fontSize: 18, fontWeight: 500, color: "#001C34" },

  metaRow: { flexDirection: "row", alignItems: "center" },
  metaIcon: { width: 16, height: 16, tintColor: "#64748B", marginRight: 8 },
  metaText: { color: "#6B7280", fontSize: 13, alignItems: "center" },
  labelText: { fontWeight: "700", color: "#344256", fontSize: 17 },
  headerContainer: {
    position: "relative",
    backgroundColor: "#001a24f1",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: "hidden",
    paddingBottom: 25,
    paddingTop: 10,
  },
  bgImage: {
    position: "absolute",
    width: "100%",
    height: "100%",
    top: 0,
    left: 0,
  },
  headerContent: {
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  flightInfo: { flexDirection: "row", alignItems: "center" },
  flightText: { color: "white", fontSize: 13, fontWeight: "600", marginLeft: 50 },
  flightSubtitle: { color: "#6B7280", fontSize: 16, marginTop: 1, marginLeft: 50 },
  timeText: { color: "#6B7280" },
});
