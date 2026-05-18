import React, { useMemo, useState } from "react";
import { View, Image, StyleSheet, TouchableOpacity } from "react-native";
import AirportDropdown from "@/components/AirportDropdown";
import { AppText, AppTextInput, BookingCard, Container, DropdownModal, EmptyContent, Loader, ScrollViewContainer } from "@/components";
import { BOOKING_STATUSES, SIMPLE_BOOKING_STATUS_OPTIONS } from "@config/config/booking.config.js";
import { MainHeading } from "@/components/MainHeading";
import { useAppSelector, useDropdown, useFilter } from "@/hooks";
import { DatePickerModal } from "@/components/DatePickerModal";
import { dayjs } from "@ui/lib/dayjs";
import { DEFAULT_DATE_RANGE } from "@ui/config";
import { usePagination, usePaginate } from "@/hooks";
import { useGetBookingsQuery } from "@/api";
import { buildQueryDateRange } from "@ui/utils/buildQueryDateRange";
import Feather from "@expo/vector-icons/Feather";
import { useRole } from "@/hooks/useRole";
import { Redirect } from "expo-router";

const ROWS_OPTIONS = [5, 10, 15];

export default function BookingsScreen() {
  const user = useAppSelector(state => state.auth.user);
  if (!user) {
    return <Redirect href="/auth/login" />;
  }

  const { page, pageSet, rowsPerPage, rowsPerPageSet } = usePagination({ defaultRowsPerPage: 8 });
  const [selectedDate, selectedDateSet] = useState(DEFAULT_DATE_RANGE);
  const [status, statusSet] = useState(BOOKING_STATUSES.PENDING);

  const queryArgs = useMemo(
    () => ({
      page,
      limit: rowsPerPage,
      status,
      "flight.dateTime": buildQueryDateRange(selectedDate),
    }),
    [page, rowsPerPage, status, selectedDate]
  );
  const { data, isLoading, isFetching } = useGetBookingsQuery(queryArgs);
  const { data: bookings, pagination } = usePaginate({ isLoading, data });
  const { filterValue, filterValueSet, filteredItems } = useFilter({ items: bookings, keys: ["status"] });

  const statusDropdown = useDropdown(220, 60);
  const rowsPerPageDropdown = useDropdown(200, 60, 100);

  const [isOpen, isOpenSet] = useState(false);
  const { isConcierge } = useRole();

  return (
    <ScrollViewContainer
      contentContainerStyle={{ paddingVertical: 20, gap: 10, flex: isLoading || isFetching || filteredItems.length < 1 ? 1 : 0 }}
      outsideScrollViewContent={
        <>
          <DatePickerModal
            visible={isOpen}
            mode="range"
            date={{
              start: dayjs(selectedDate.start).toDate(),
              end: dayjs(selectedDate.end).toDate(),
            }}
            onClose={() => isOpenSet(false)}
            onSelect={d => selectedDateSet(d)}
          />
          {/* Anchored Status Dropdown */}
          <DropdownModal state={statusDropdown}>
            <AirportDropdown
              title="Status"
              valueKey="value"
              items={SIMPLE_BOOKING_STATUS_OPTIONS}
              onSelect={code => {
                statusSet(code);
                statusDropdown.close();
                pageSet(1);
              }}
              onClose={statusDropdown.close}
              maxHeight={200}
            />
          </DropdownModal>
          {/* Anchored Rows-per-page Dropdown */}
          <DropdownModal state={rowsPerPageDropdown}>
            <AirportDropdown
              title="Rows per page"
              items={ROWS_OPTIONS.map(r => ({ code: String(r), label: String(r) }))}
              onSelect={code => {
                const n = Number(code);
                rowsPerPageSet(n);
                rowsPerPageDropdown.close();
                pageSet(1);
              }}
              onClose={rowsPerPageDropdown.close}
              maxHeight={240}
            />
          </DropdownModal>
        </>
      }
    >
      <MainHeading
        heading={isConcierge ? "Assignments" : "Booking"}
        description={isConcierge ? "Manage your current and upcoming assignments" : "Here's a summary of your booking activities."}
      />
      <Container style={{ gap: 15 }}>
        <View style={styles.searchBoxAndStatusContainer}>
          <View style={styles.searchBox}>
            <Feather name="search" style={styles.searchIcon} size={15} />
            <AppTextInput
              placeholder="Search"
              placeholderTextColor="#94A3B8"
              value={filterValue}
              onChangeText={t => {
                filterValueSet(t);
              }}
              style={styles.searchInput}
            />
          </View>
          <View style={styles.controlsRow}>
            <TouchableOpacity style={styles.iconButton} onPress={() => isOpenSet(true)} activeOpacity={0.85}>
              <Feather name="calendar" size={14} style={styles.smallIcon} />
              <AppText style={styles.smallControlText}>{dayjs(selectedDate.start).format("DD MMM YY")}</AppText>
              <AppText style={styles.smallControlText}>-</AppText>
              <AppText style={styles.smallControlText}>{dayjs(selectedDate.end).format("DD MMM YY")}</AppText>
            </TouchableOpacity>

            <TouchableOpacity style={styles.smallControl} ref={statusDropdown.triggerRef} onPress={statusDropdown.toggle} activeOpacity={0.85}>
              <AppText style={styles.smallControlText}>{status}</AppText>
              <Image source={require("@/assets/icons/chevron-down.png")} style={styles.chevIcon} />
            </TouchableOpacity>
          </View>
        </View>

        {isLoading || isFetching ? (
          <Loader />
        ) : !filteredItems?.length ? (
          <EmptyContent
            heading={isConcierge ? "No Assignments" : "No Bookings"}
            description={isConcierge ? "You Currently Do not have any assignments" : "You don't have any bookings at the moment"}
            buttonText={!isConcierge && "Book a Service"}
          />
        ) : (
          <>
            {/* Bookings list */}
            <View style={styles.listContainer}>
              {filteredItems?.map((b: any, index: number) => (
                <BookingCard key={index} item={b} queryArgs={queryArgs} />
              ))}
            </View>
            {/* Pagination Row */}
            <View style={[styles.paginationRow, { marginTop: "auto" }]}>
              {/* Previous Button */}
              <TouchableOpacity
                disabled={!pagination.hasPrevPage}
                onPress={() => pageSet(p => Math.max(0, p - 1))}
                style={[styles.pageBtn, !pagination.hasPrevPage && styles.disabledBtn]}
              >
                <Image source={require("@/assets/icons/chevron-left.png")} style={styles.arrowIcon} resizeMode="contain" />
                <AppText style={styles.pageText}>Prev</AppText>
              </TouchableOpacity>

              {/* Rows per page Dropdown */}
              {/* <View style={{ gap: 20, flexDirection: "row", alignItems: "center" }}>
                <AppText style={styles.rowsLabel}>Rows per page</AppText>
                <TouchableOpacity ref={rowsPerPageDropdown.triggerRef} onPress={rowsPerPageDropdown.toggle} style={styles.rowsDropdownBox}>
                  <AppText style={styles.rowsValue}>{rowsPerPage}</AppText>
                  <Image source={require("@/assets/icons/chevron-down.png")} style={styles.chevIcon} />
                </TouchableOpacity>
              </View> */}
              <AppText style={styles.showingText}>
                Showing {pagination.skip + 1} - {Math.min(pagination.skip + rowsPerPage, pagination.totalDocuments)} of {pagination.totalDocuments}
              </AppText>

              {/* Next Button */}
              <TouchableOpacity
                disabled={!pagination.hasNextPage}
                onPress={() => pageSet(p => Math.min(pagination.totalPages, p + 1))}
                style={[styles.pageBtn, !pagination.hasNextPage && styles.disabledBtn]}
              >
                <AppText style={styles.pageText}>Next</AppText>
                <Image source={require("@/assets/icons/chevron-right.png")} style={styles.arrowIcon} resizeMode="contain" />
              </TouchableOpacity>
            </View>

            {/* Showing Text */}
          </>
        )}
      </Container>
    </ScrollViewContainer>
  );
}

/* ======================= STYLES ======================= */
const styles = StyleSheet.create({
  bookingsContainer: {
    borderColor: "#E2E8F0",
    borderWidth: 1,
    borderRadius: 14,
    padding: 10,
    backgroundColor: "white",
  },

  /* controls */
  searchBoxAndStatusContainer: { gap: 8 },
  controlsRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  searchIcon: { color: "#94A3B8", marginRight: 4 },
  searchInput: { flex: 1, padding: 0, fontSize: 14, color: "#0F172A" },

  smallControl: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flex: 0.8,
  },
  smallControlText: { color: "#858C95", fontSize: 13 },

  chevIcon: { width: 18, height: 18, tintColor: "#344256" },
  iconButton: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 4,
    flex: 1,
  },
  smallIcon: { color: "gray" },

  /* rows + pagination inside container */
  rowsPaginationRow: { flexDirection: "row", alignItems: "center" },
  rowsWrapper: { minWidth: 120 },
  pageInfoText: { color: "#64748B", marginRight: 12 },

  /* list */
  listContainer: {
    gap: 10,
  },

  paginationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  rowsDropdownBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  rowsLabel: {
    color: "#475569",
    fontSize: 12,
    marginRight: -15,
  },

  rowsValue: {
    fontWeight: "600",
    color: "#001C34",
    marginRight: 4,
  },

  showingText: {
    textAlign: "center",
    color: "#64748B",
    fontSize: 12,
  },
  pageBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  arrowIcon: {
    width: 14,
    height: 14,
    tintColor: "#001C34",
  },

  pageText: {
    color: "#001C34",
    fontSize: 14,
    marginHorizontal: 4,
  },
  /* overlay fill for anchored dropdowns */
  overlayFill: { ...StyleSheet.absoluteFillObject, zIndex: 900 },
  disabledBtn: {
    opacity: 0.5,
  },
});
