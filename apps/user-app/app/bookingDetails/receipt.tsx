import React, { useMemo } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Share } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { AppText, AppTextInput, Avatar, Loader, OuterScreensHeader, ScrollViewContainer } from "@/components";
import { useGetBookingByIdQuery } from "@/api";
import { Booking } from "@/types";
import { useDebouncedRouter, useScreenHeader } from "@/hooks";
import { getFullName } from "@ui/utils/getFullName";
import { useDayjs } from "@ui/lib";
import { DATE_FORMATS } from "@config/index";
import { getPrice } from "@ui/utils/getPrice";

const Receipt = () => {
  const router = useDebouncedRouter();
  const params = useLocalSearchParams();

  const { bookingId } = params;

  useScreenHeader({
    header: <OuterScreensHeader title="Booking Receipt" description="See your booking receipt details" />,
  });

  const localQueryArgs = useMemo(() => ({ id: bookingId, populate: [`user:_id,firstName,lastName,img_url,email,phone`] }), [bookingId]);
  const { data, isLoading, isFetching } = useGetBookingByIdQuery(localQueryArgs, { skip: !bookingId });
  const item = (data?.data || {}) as Booking;

  const { format } = useDayjs();

  const handleShareReceipt = async () => {
    const lines = [
      "===== Worldwide Greeter Receipt =====",
      `Booking ID: ${item?.bookingId || bookingId}`,
      "",
      `Service Date: ${format(item?.flight?.dateTime, DATE_FORMATS.GLOBAL)}`,
      `Location: ${item?.flight?.airport?.name || "-"}`,
      `Service Type: ${item?.serviceType || "-"}`,
      "",
      `Amount: ${getPrice(item?.price?.currency, item?.price?.basePrice)}`,
      `Total: ${getPrice(item?.price?.currency, item?.price?.basePrice)}`,
      "",
      "Thank you for choosing Worldwide Greeter!",
      "Questions? support@worldwidegreeter.com",
    ];
    await Share.share({ message: lines.join("\n"), title: "Booking Receipt" });
  };

  return (
    <ScrollViewContainer>
      {/* Receipt Card */}
      {isLoading || isFetching ? (
        <Loader />
      ) : (
        <View style={styles.card}>
          <AppText style={styles.receiptTitle}>Receipt</AppText>
          <AppText style={styles.bookingId}>Booking ID: {item?.bookingId || bookingId}</AppText>

          <View style={styles.profileSection}>
            <Avatar user={item.user} style={{ width: 70, height: 70, borderRadius: 35, marginBottom: 10 }} />
            <AppText style={styles.profileName}>{getFullName(item?.user)}</AppText>
            {/* <AppText style={styles.profileSubtitle}>Arriving Airport Concierge Services</AppText> */}
          </View>

          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <AppText style={styles.label}>Service Date:</AppText>
              <AppText style={styles.value}>{format(item?.flight?.dateTime, DATE_FORMATS.GLOBAL)}</AppText>
            </View>
            <View style={styles.infoRow}>
              <AppText style={styles.label}>Location:</AppText>
              <AppText style={styles.value}>{item?.flight?.airport?.name}</AppText>
            </View>
            <View style={styles.infoRow}>
              <AppText style={styles.label}>Service Type:</AppText>
              <AppText style={styles.value}>{item?.serviceType}</AppText>
            </View>
            <View style={styles.infoRow}>
              <AppText style={styles.label}>Transaction ID:</AppText>
              <AppText style={styles.value}>{}</AppText>
            </View>

            <View style={styles.divider} />

            <View style={styles.infoRow}>
              <AppText style={styles.label}>Service Amount:</AppText>
              <AppText style={styles.value}>{`${getPrice(item?.price?.currency, item?.price?.basePrice)}`}</AppText>
            </View>

            <View style={styles.divider} />

            <View style={[styles.infoRow, { marginBottom: 20 }]}>
              <AppText style={[styles.value, { fontSize: 17 }]}>Total:</AppText>
              <AppText style={[styles.value, { fontWeight: "700", fontSize: 17 }]}>{`${getPrice(item?.price?.currency, item?.price?.basePrice)}`}</AppText>
            </View>
          </View>

          {/* Buttons */}
          <TouchableOpacity style={styles.downloadBtn} onPress={handleShareReceipt}>
            <Image source={require("@/assets/icons/download.png")} style={styles.downloadIcon} />
            <AppText style={styles.downloadText}>Share Receipt</AppText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              if (bookingId) {
                router.push({
                  pathname: "/bookingDetails/details",
                  params: { bookingId },
                });
              }
            }}
            style={styles.downloadBtn}
          >
            <Image source={require("@/assets/icons/message.png")} style={styles.messageIcon} resizeMode="contain" />
            <AppText style={styles.downloadText}>View Details</AppText>
          </TouchableOpacity>

          {/* Rating
          <View style={styles.ratingContainer}>
            <AppText style={styles.ratingLabel}>Rate your experience</AppText>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map(i => (
                <Image
                  key={i}
                  source={i <= ratingNum ? require("@/assets/icons/star.png") : require("@/assets/icons/star-outline.png")}
                  style={styles.starIcon}
                  resizeMode="contain"
                />
              ))}
            </View>
          </View> */}

          <AppText style={styles.footerText}>Thank you for choosing Worldwide Greeter!</AppText>
          <AppText style={styles.footerSubText}>
            For questions about this receipt, contact{"\n"}
            <AppText>support@worldwidegreeter.com</AppText>
          </AppText>
        </View>
      )}
    </ScrollViewContainer>
  );
};

export default Receipt;

const styles = StyleSheet.create({
  /* Receipt Card */
  card: {
    paddingVertical: 26,
    paddingHorizontal: 20,
  },
  receiptTitle: {
    fontWeight: "700",
    color: "#001C34",
    fontSize: 18,
    textAlign: "center",
  },
  bookingId: {
    color: "#6B7280",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 20,
  },

  profileSection: { alignItems: "center", marginBottom: 20 },
  profileImg: { width: 70, height: 70, borderRadius: 35, marginBottom: 10 },
  profileName: { fontSize: 18, fontWeight: "700", color: "#001C34" },
  profileSubtitle: { color: "001C34", fontSize: 13 },

  infoSection: { marginTop: 10 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  label: { color: "#6B7280", fontSize: 14 },
  value: { color: "#344256", fontWeight: "600", fontSize: 14 },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    marginVertical: 12,
  },

  downloadBtn: {
    backgroundColor: "#001C34",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    marginVertical: 10,
  },
  downloadIcon: { width: 18, height: 18, tintColor: "white", marginRight: 8 },
  downloadText: { color: "white" },

  messageBtn: {
    backgroundColor: "#F1F5F9",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    marginTop: 10,
  },
  messageIcon: { width: 18, height: 18, tintColor: "#001A24", marginRight: 8 },
  messageText: { color: "#001A24" },

  ratingContainer: { alignItems: "center", marginTop: 20 },
  ratingLabel: { color: "6B7280", marginBottom: 6 },
  stars: { flexDirection: "row", gap: 4, marginBottom: 16 },
  starIcon: { width: 20, height: 20 },

  footerText: {
    textAlign: "center",
    color: "#6B7280",
    marginBottom: 4,
  },
  footerSubText: {
    textAlign: "center",
    color: "#6B7280",
    fontSize: 13,
    lineHeight: 18,
  },
});
