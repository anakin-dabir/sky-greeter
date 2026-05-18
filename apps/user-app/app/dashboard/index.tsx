import React, { useEffect, useMemo, useState } from "react";
import { Redirect, useRouter } from "expo-router";
import { View, Image, ScrollView, StyleSheet, TouchableOpacity } from "react-native";
import AirportDropdown from "@/components/AirportDropdown";
import { AirportSelect, AppText, AppTextInput, DashboardHeader, DropdownModal, ScrollViewContainer, SimpleSelect } from "@/components";
import { SERVICE_TYPES_ENUM, RESERVATION_TYPE_ENUM } from "@config/config/booking.config.js";
import { useScreenHeader } from "@/hooks/useScreenHeader";
import { useDropdown } from "@/hooks";
import { Airport } from "@/types";
import { useRole } from "@/hooks/useRole";
import { useQuoteBookingMutation } from "@/api";
import { getPrice } from "@ui/utils/getPrice";
import { resolvePackageTier } from "@ui/utils";

const FLIGHT_TYPES = [
  { code: "Domestic", label: "Domestic" },
  { code: "International", label: "International" },
];
const SERVICES = SERVICE_TYPES_ENUM;
const TAB_OPTIONS = RESERVATION_TYPE_ENUM;

export default function DashboardHome() {
  const { isConcierge } = useRole();

  if (isConcierge) {
    return <Redirect href="/dashboard/bookings" />;
  }

  const [selectedTab, setSelectedTab] = useState("Arrival");

  useScreenHeader({
    header: (
      <DashboardHeader
        bottomContent={
          <View style={styles.reservationSection}>
            <AppText style={styles.sectionHeading}>Select Your Reservation Type</AppText>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabScrollView} contentContainerStyle={styles.tabScrollContent}>
              <View style={styles.reservationTabs}>
                {TAB_OPTIONS.map((tab, index) => {
                  const selected = selectedTab === tab;
                  return (
                    <TouchableOpacity key={index} activeOpacity={0.8} onPress={() => setSelectedTab(tab)}>
                      <View style={[styles.tabButton, { borderColor: selected ? "#47B0F3" : "transparent", borderWidth: 2 }]}>
                        <AppText style={[styles.tabText, { color: selected ? "#47B0F3" : "#0F172A" }]}>{tab}</AppText>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        }
      />
    ),
  });

  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedFlightType, setSelectedFlightType] = useState<string | null>(null);

  // Passengers/bags/pets
  const [adults, setAdults] = useState<number | null>(0);
  const [children, setChildren] = useState<number | null>(0);
  const [infant, setInfant] = useState<number | null>(0);
  const [bags, setBags] = useState<number | null>(0);
  const [pets, setPets] = useState<number | null>(0);

  const [showEstimate, setShowEstimate] = useState(false);
  const router = useRouter();

  const [selectedAirport, setSelectedAirport] = useState<Airport | null>(null);

  // Form validation
  const [errors, setErrors] = useState<Record<string, string>>({});
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!selectedService) newErrors.service = "Please select a Service.";
    if (!selectedAirport) newErrors.airport = "Please select your Airport";
    if (!selectedFlightType) newErrors.flightType = "Please choose a Flight Type.";
    if (!adults || adults === 0) newErrors.adults = "At least 1 adult is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const serviceDropdown = useDropdown(400);
  const airportDropdown = useDropdown(300);
  const flightTypeDropdown = useDropdown(140);

  const [quoteBooking, { data: quoteResponse, isLoading: quoteLoading }] = useQuoteBookingMutation();
  const packageTier = useMemo(() => resolvePackageTier(selectedService), [selectedService]);

  const quotePayload = useMemo(() => {
    if (!showEstimate || !selectedService || !selectedAirport || !packageTier) return null;

    return {
      airport: {
        code: selectedAirport?.iata,
      },
      packageTier,
      travelers: {
        adults: Number(adults) || 1,
        children: Number(children) || 0,
      },
      addOns: [],
    };
  }, [showEstimate, selectedService, selectedAirport, adults, children, packageTier]);

  useEffect(() => {
    if (!quotePayload) return;
    quoteBooking(quotePayload);
  }, [quotePayload, quoteBooking]);

  const quote = (quoteResponse as any)?.data;
  const price = quote?.breakdown?.finalTotal ? { currency: quote?.currency, basePrice: quote?.breakdown?.finalTotal } : {};
  const priceLoading = quoteLoading && !price?.basePrice;
  const estimateLabel = price?.basePrice ? getPrice(price?.currency, price?.basePrice) : "--";

  return (
    <ScrollViewContainer
      bottomContentPadding={10}
      contentContainerStyle={{
        paddingVertical: 20,
        justifyContent: "space-between",
        gap: 40,
      }}
      outsideScrollViewContent={
        <>
          <DropdownModal state={serviceDropdown}>
            <View
              style={{
                flex: 1,
                backgroundColor: "white",
                borderRadius: 16,
                borderWidth: 1,
                borderColor: "#E2E8F0",
                maxHeight: 260,
                padding: 10,
              }}
            >
              <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator>
                {SERVICES.map(service => (
                  <TouchableOpacity
                    key={service}
                    style={{ paddingVertical: 10, paddingHorizontal: 6 }}
                    onPress={() => {
                      setSelectedService(service);
                      serviceDropdown.close();
                    }}
                  >
                    <AppText style={{ color: "#0F172A", fontSize: 14, fontWeight: "600" }}>{service}</AppText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </DropdownModal>

          <DropdownModal state={flightTypeDropdown}>
            <AirportDropdown
              title="Select Flight"
              items={FLIGHT_TYPES}
              onSelect={code => {
                setSelectedFlightType(code);
                flightTypeDropdown.close();
              }}
              onClose={flightTypeDropdown.close}
              maxHeight={160}
            />
          </DropdownModal>

          <AirportSelect setSelectedAirport={setSelectedAirport} airportDropdown={airportDropdown} />
        </>
      }
    >
      <View style={{ gap: 10 }}>
        <View style={styles.formContainer}>
          {/* Service Dropdown */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Service</AppText>
            <TouchableOpacity ref={serviceDropdown.triggerRef} activeOpacity={0.9} onPress={serviceDropdown.toggle} style={styles.dropdownButton}>
              <AppText style={[styles.dropdownText, { color: selectedService ? "#0F172A" : "#94A3B8" }]}>{selectedService ?? "Select Service"}</AppText>
              <Image source={require("@/assets/icons/chevron-down.png")} style={styles.dropdownIcon} />
            </TouchableOpacity>
            {errors.service && <AppText style={{ color: "red", marginTop: 4 }}>{errors.service}</AppText>}
          </View>

          {/* Airport */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Airport</AppText>
            <TouchableOpacity ref={airportDropdown.triggerRef} activeOpacity={0.9} onPress={airportDropdown.toggle} style={styles.dropdownButton}>
              <AppText numberOfLines={1} style={[styles.dropdownText, { color: selectedAirport ? "#0F172A" : "#94A3B8" }]}>
                {selectedAirport ? `${selectedAirport.name} (${selectedAirport.iata})` : "Select your airport"}
              </AppText>
              <Image source={require("@/assets/icons/chevron-down.png")} style={styles.dropdownIcon} />
            </TouchableOpacity>
            {errors.airport && <AppText style={{ color: "red", marginTop: 4 }}>{errors.airport}</AppText>}
          </View>

          {/* Flight Type */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Flight Type</AppText>
            <TouchableOpacity ref={flightTypeDropdown.triggerRef} activeOpacity={0.9} onPress={flightTypeDropdown.toggle} style={styles.dropdownButton}>
              <AppText style={[styles.dropdownText, { color: selectedFlightType ? "#0F172A" : "#94A3B8" }]}>
                {selectedFlightType ?? "Select flight type"}
              </AppText>
              <Image source={require("@/assets/icons/chevron-down.png")} style={styles.dropdownIcon} />
            </TouchableOpacity>
            {errors.flightType && <AppText style={{ color: "red", marginTop: 4 }}>{errors.flightType}</AppText>}
          </View>

          {/* Passengers */}
          <View style={styles.passengerRow}>
            {[
              { label: "Adults", value: adults, setter: setAdults },
              { label: "Children", value: children, setter: setChildren },
              { label: "Infants", value: infant, setter: setInfant },
            ].map(({ label, value, setter }, idx) => (
              <SimpleSelect key={idx} label={label} value={value} onChange={setter} />
            ))}
          </View>

          <View style={styles.passengerRow}>
            {[
              { label: "Bags", value: bags, setter: setBags },
              { label: "Pets", value: pets, setter: setPets },
            ].map(({ label, value, setter }, idx) => (
              <SimpleSelect key={idx} label={label} value={value} onChange={setter} />
            ))}
          </View>
          {errors.adults && <AppText style={{ color: "red", marginTop: 4 }}>{errors.adults}</AppText>}
        </View>

        {showEstimate && (
          <View style={styles.estimateContainer}>
            <View style={styles.estimateBox}>
              <AppText style={styles.estimateLabel}>Service Estimate:</AppText>
              <AppText style={styles.estimateValue}>{priceLoading ? "Estimating..." : estimateLabel}</AppText>
            </View>
            <AppText style={styles.estimateNote}>
              The figure mentioned above is an estimate based on the details shared by the customer and may change after our customer service team reviews it.
              All services depend on availability. Our usual curbside check-in time is 2 hours before departure. If you need to meet earlier, please reach out
              to our office with your desired curbside time. Please note that extra fees may apply.
            </AppText>
          </View>
        )}
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        style={styles.proceedButton}
        onPress={() => {
          if (!validateForm()) return;
          if (!showEstimate) {
            setShowEstimate(true);
            return;
          }

          const formData = {
            service: selectedService,
            airport: selectedAirport,
            flightType: selectedFlightType,
            adults,
            children,
            infant,
            bags,
            pets,
            reservationType: selectedTab,
            packageTier,
          };

          router.push({
            pathname: "/booking",
            params: {
              data: JSON.stringify(formData),
              price: JSON.stringify(price),
            },
          });
        }}
      >
        <AppText style={styles.proceedButtonText}>Proceed</AppText>
      </TouchableOpacity>
    </ScrollViewContainer>
  );
}

const styles = StyleSheet.create({
  reservationSection: {
    alignItems: "center",
    width: "100%",
  },
  tabScrollView: {
    width: "100%",
  },
  tabScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 5,
  },
  reservationTabs: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 5,
  },
  sectionHeading: {
    color: "white",
    fontWeight: "600",
    fontSize: 20,
    marginBottom: 14,
  },
  tabButton: {
    backgroundColor: "white",
    paddingVertical: 8,
    paddingHorizontal: 22,
    borderRadius: 25,
  },
  tabText: {
    fontWeight: "600",
    fontSize: 14,
  },
  formContainer: { backgroundColor: "#F1F5F9", borderRadius: 16, padding: 14 },
  formField: { marginBottom: 14 },
  formLabel: { color: "#0F172A", fontWeight: "600", marginBottom: 6, fontSize: 14 },
  dropdownButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "white",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  dropdownText: { color: "#475569", fontSize: 14, flexShrink: 1 },
  dropdownIcon: { width: 25, height: 15, tintColor: "#475569" },
  passengerRow: { flexDirection: "row", justifyContent: "space-between", gap: 10, marginBottom: 12 },
  passengerField: { flex: 1 },
  floatingDropdownCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginTop: 6,
  },
  dropdownTitle: { fontSize: 13, color: "#64748B", paddingHorizontal: 4, marginBottom: 6, textTransform: "capitalize" },
  dottedDivider: { borderBottomWidth: 1, borderStyle: "dotted", borderColor: "#CBD5E1", marginBottom: 10 },
  dropdownItem: { paddingVertical: 10, paddingHorizontal: 14 },
  dropdownItemText: { color: "#0F172A", fontSize: 14 },
  proceedButton: {
    backgroundColor: "#0F172A",
    paddingVertical: 14,
    borderRadius: 15,
    marginTop: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  proceedButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600", letterSpacing: 0.3 },
  numericDropdownWrapper: { position: "absolute", top: 55, left: -15, right: -15, alignSelf: "center", zIndex: 200, elevation: 12, alignItems: "center" },
  estimateContainer: {
    width: "90%",
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  estimateBox: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#e0f1fcff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#47B0F3",
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  estimateLabel: {
    color: "#344256",
    fontWeight: "600",
    fontSize: 16,
    marginRight: 8,
  },
  estimateValue: {
    color: "#344256",
    fontWeight: "700",
    fontSize: 16,
  },
  estimateNote: {
    fontSize: 16,
    color: "#344256",
    lineHeight: 17,
    marginTop: 10,
    fontWeight: 400,
  },
});
