import React, { useMemo } from "react";
import { View, Image, StyleSheet } from "react-native";
import { AppText, LineChart, MainHeading, ScrollViewContainer, Skeleton } from "@/components";
import { useGetChartAnalyticsQuery, useGetKpisQuery } from "@/api";
import Earth from "@/assets/icons/trip.png";
import Plane from "@/assets/icons/active-booking.png";
import Star from "@/assets/icons/rating.png";
import BanknoteArrowDown from "@/assets/icons/time-saved.png";
import { useRole } from "@/hooks/useRole";

export default function Analytics() {
  const { isConcierge } = useRole();
  const { data, isLoading, isFetching } = useGetKpisQuery({});
  const kpisData = data?.data;

  const analytics = useMemo(
    () => [
      { label: isConcierge ? "Completed Jobs" : "Total Trips", value: kpisData?.volume, Icon: Earth, backgroundColor: "#E0F2FE", tintColor: "#0284C7" },
      {
        label: isConcierge ? "Total Earnings" : "Total Spent",
        value: kpisData?.financial,
        isMoney: true,
        Icon: Plane,
        backgroundColor: "#DCFCE7",
        tintColor: "#16A34A",
      },
      { label: "Average Rating", value: kpisData?.quality, Icon: Star, backgroundColor: "#E2E8F0", tintColor: "#0F172A" },
      {
        label: isConcierge ? "Avg. Earn / Job" : "Avg. Trip Cost",
        value: kpisData?.efficiency,
        isMoney: true,
        Icon: BanknoteArrowDown,
        backgroundColor: "#FEE2E2",
        tintColor: "#DC2626",
      },
    ],
    [kpisData]
  );

  const { data: cData, isLoading: cIsLoading, isFetching: cIsFetching } = useGetChartAnalyticsQuery({});
  const chartData = cData?.data;

  return (
    <ScrollViewContainer contentContainerStyle={{ paddingVertical: 20, gap: 15 }}>
      <MainHeading heading="Analytics" description="Here’s a summary of your recent activities." />
      <View style={styles.bookingSection}>
        {analytics.map((analytic, index) => {
          const val = analytic.isMoney
            ? `$ ${Number(analytic.value?.value || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })}`
            : analytic.value?.value || 0;

          return (
            <View style={styles.card} key={index}>
              <View style={[styles.iconCircle, { backgroundColor: analytic.backgroundColor }]}>
                <Image source={analytic.Icon} style={[styles.cardIcon, { tintColor: analytic.tintColor }]} />
              </View>
              {isLoading || isFetching ? (
                <>
                  <Skeleton width={60} height={24} />
                  <Skeleton width={90} height={16} style={{ marginTop: 2 }} />
                </>
              ) : (
                <>
                  <AppText style={styles.cardValue}>{val}</AppText>
                  <AppText style={styles.cardLabel}>{analytic.label}</AppText>
                </>
              )}
            </View>
          );
        })}
      </View>
      <View style={styles.analyticsSection}>
        <LineChart
          hideCartesianGrid={true}
          loading={cIsLoading || cIsFetching}
          data={chartData}
          heading={isConcierge ? "Monthly Earnings" : "Monthly Spendings"}
          dataKeys={[
            {
              key: isConcierge ? "earnings" : "spent",
              color: "#47b0f3",
              label: isConcierge ? "Earnings" : "Spendings",
              isMoney: true,
            },
          ]}
        />

        <LineChart
          hideCartesianGrid={true}
          loading={cIsLoading || cIsFetching}
          data={chartData}
          heading={isConcierge ? "Assignment Analytics" : "Booking Analytics"}
          dataKeys={[
            {
              key: "count",
              color: "#001a24f1",
              label: isConcierge ? "Total Assignments" : "Total Trips",
            },
            {
              key: "avgValue",
              color: "#22c55e",
              label: isConcierge ? "Avg. Earn" : "Avg. Spent",
              isMoney: true,
            },
          ]}
        />
      </View>
    </ScrollViewContainer>
  );
}

const styles = StyleSheet.create({
  bookingSection: {
    gap: 20,
  },
  bookingTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0F172A",
  },
  bookingSubtitle: {
    color: "#475569",
    fontSize: 14,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 14,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: "center",
    borderColor: "#E2E8F0",
    borderWidth: 1,
    gap: 2,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  cardIcon: {
    width: 26,
    height: 26,
  },
  cardValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#001C34",
  },
  cardLabel: {
    color: "#374758",
    fontSize: 13,
  },
  analyticsSection: {
    gap: 20,
  },
});
