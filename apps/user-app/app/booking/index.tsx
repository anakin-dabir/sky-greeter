import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, Image, StyleSheet, TouchableOpacity, Animated, Alert, Pressable } from "react-native";
import AirportDropdown from "@/components/AirportDropdown";
import { useRouter } from "expo-router";
import { useLocalSearchParams } from "expo-router";
import { AppText, AppTextInput, DropdownModal, KeyboardStickyFooter, OuterScreensHeader, ScrollViewContainer, toast } from "@/components";
import { useAppSelector, useDropdown, useExternalLink } from "@/hooks";
import { useCreateBookingMutation, useQuoteBookingMutation } from "@/api";
import * as WebBrowser from "expo-web-browser";
import { useScreenHeader } from "@/hooks/useScreenHeader";
import { LANGUAGES } from "@config/config/languages.config.js";
import { transformBookingPayload } from "@ui/utils/transformBookingPayload";
import { resolvePackageTier } from "@ui/utils";
import { DatePickerModal } from "@/components/DatePickerModal";
import { callApi } from "@/utils";
import { getPrice } from "@ui/utils/getPrice";
import { PRIVACY_POLICY_URL } from "@/constants";

const BOOKING_LANGUAGE_OPTIONS = LANGUAGES.map(language => ({
  ...language,
  bookingLabel: `${language.label} ${language.fullLabel}`,
}));

export default function Booking() {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState<"Flight" | "Passenger" | "Checkout">("Flight");
  const [showFlight, setShowFlight] = useState(true);

  useScreenHeader({
    header: (
      <OuterScreensHeader
        backCallback={() => {
          if (currentStep === "Checkout") {
            setCurrentStep("Passenger");
          } else if (currentStep === "Passenger") {
            setCurrentStep("Flight");
            setShowFlight(true);
          } else {
            router.back();
          }
        }}
        title="Flight Information"
        bottomContent={
          <View style={styles.progressRow}>
            {[
              { key: "Flight", icon: require("@/assets/icons/pencil.png") },
              { key: "Passenger", icon: require("@/assets/icons/plane-dept.png") },
              { key: "Checkout", icon: require("@/assets/icons/plane-dept.png") },
            ].map((step, idx) => {
              const isCompleted =
                (currentStep === "Passenger" && step.key === "Flight") || (currentStep === "Checkout" && (step.key === "Flight" || step.key === "Passenger"));
              const isActive = currentStep === step.key;
              const canGoBack = isCompleted;

              return (
                <React.Fragment key={step.key}>
                  <TouchableOpacity
                    disabled={!canGoBack}
                    activeOpacity={0.8}
                    onPress={() => {
                      if (canGoBack) {
                        if (step.key === "Flight") {
                          setCurrentStep("Flight");
                          setShowFlight(true);
                        } else if (step.key === "Passenger" && currentStep === "Checkout") {
                          setCurrentStep("Passenger");
                        }
                      }
                    }}
                  >
                    <View style={[styles.progressStep, (isActive || isCompleted) && styles.progressStepActive, !canGoBack && { opacity: 0.5 }]}>
                      <Image source={step.icon} style={[styles.stepIcon, isActive || isCompleted ? styles.stepIconActive : styles.stepIconInactive]} />
                      <AppText style={[styles.stepText, isActive || isCompleted ? styles.stepTextActive : styles.stepTextInactive]}>{step.key}</AppText>
                    </View>
                  </TouchableOpacity>

                  {idx < 2 && <View style={styles.stepDivider} />}
                </React.Fragment>
              );
            })}
          </View>
        }
      />
    ),
  });

  const user = useAppSelector(state => state.auth.user);
  const params = useLocalSearchParams();
  const dataParam = Array.isArray(params.data) ? params.data[0] : params.data;
  const bookingData = dataParam ? JSON.parse(dataParam) : null;
  const initialPrice = typeof params?.price === "string" ? JSON.parse(params.price) : null;

  // field states
  const [flightNo, setFlightNo] = useState("");
  const [selectedAirline, setSelectedAirline] = useState("");
  const [flightTime, setFlightTime] = useState("");
  const [driverDrop, setDriverDrop] = useState<string | null>("No");
  // Flight Date picker
  const [flightDate, setFlightDate] = useState<Date | null>(null);
  const [ampm, setAmpm] = useState<"AM" | "PM">("AM");

  const [driverCompany, setDriverCompany] = useState("");
  const [driverNumber, setDriverNumber] = useState("");
  const [driverName, setDriverName] = useState("");
  const [driverContact, setDriverContact] = useState("");

  const [showFlightDatePicker, setShowFlightDatePicker] = useState(false);

  const [confirmationNumber, setConfirmationNumber] = useState("");
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState(user?.phoneNo ?? "");
  const [gender, setGender] = useState<string | null>(null);
  const [age, setAge] = useState("");
  const [language, setLanguage] = useState("");
  const [note, setNote] = useState(user?.profile?.specialRequest ?? "");
  const [agreed, setAgreed] = useState(false);

  const validateEmail = (e: string) => {
    return /^\S+@\S+\.\S+$/.test(e);
  };

  const isValidFlightTime = (value: string) => /^(0[1-9]|1[0-2]):[0-5][0-9]$/.test(value.trim());
  const phoneDigits = phone.replace(/\D/g, "");
  const isPassengerValid = Boolean(
    confirmationNumber &&
      confirmationNumber.trim() &&
      firstName &&
      firstName.trim() &&
      lastName &&
      lastName.trim() &&
      age &&
      age.trim() &&
      language &&
      language.trim() &&
      validateEmail(email) &&
      phoneDigits.length >= 7
  );
  //
  const validateDriverFields = () => {
    if (driverDrop === "Yes") {
      if (!driverCompany.trim() || !driverNumber.trim() || !driverName.trim() || !driverContact.trim()) {
        Alert.alert("Incomplete", "Please fill all driver details.");
        return false;
      }
    }
    return true;
  };

  const [createBooking, { isLoading }] = useCreateBookingMutation();
  const [quoteBooking, { data: quoteResponse, isLoading: isQuoteLoading }] = useQuoteBookingMutation();

  const packageTier = bookingData?.packageTier || resolvePackageTier(bookingData?.service);
  const quotePayload = useMemo(() => {
    if (!bookingData?.airport || !packageTier) return null;

    const serviceDateTime =
      flightDate && isValidFlightTime(flightTime)
        ? (() => {
            const [hourString, minuteString] = flightTime.split(":");
            const rawHour = Number(hourString || 0);
            const hour24 = String(ampm).toUpperCase() === "PM" ? (rawHour % 12) + 12 : rawHour % 12;

            return new Date(
              flightDate.getFullYear(),
              flightDate.getMonth(),
              flightDate.getDate(),
              hour24,
              Number(minuteString || 0),
              0,
              0
            ).toISOString();
          })()
        : undefined;

    return {
      airport: {
        code: bookingData.airport.iata || bookingData.airport.icao,
      },
      packageTier,
      travelers: {
        adults: Number(bookingData.adults) || 1,
        children: Number(bookingData.children) || 0,
      },
      addOns: [],
      schedule: {
        serviceDateTime,
      },
    };
  }, [ampm, bookingData, flightDate, flightTime, packageTier]);

  useEffect(() => {
    if (!quotePayload) return;
    quoteBooking(quotePayload);
  }, [quoteBooking, quotePayload]);

  const quotedPrice = (quoteResponse as any)?.data?.breakdown?.finalTotal
    ? {
        currency: (quoteResponse as any)?.data?.currency,
        basePrice: (quoteResponse as any)?.data?.breakdown?.finalTotal,
      }
    : null;
  const price = quotedPrice || initialPrice;
  const priceLabel =
    isQuoteLoading && !quotedPrice
      ? "Estimating..."
      : typeof price?.basePrice === "number"
        ? getPrice(price?.currency, price?.basePrice)
        : "--";

  async function payBooking(payload: any) {
    await callApi(createBooking, payload, { serverError: true, serverSuccess: true }, async data => {
      const squareUrl = data.url;
      const result = await WebBrowser.openAuthSessionAsync(squareUrl, `worldwidegreeter://booking/thank-you/${data.bookingId}`, {
        enableDefaultShareMenuItem: true,
        enableBarCollapsing: false,
        windowName: "Square Payment",
        showTitle: true,
        dismissButtonStyle: "cancel",
      });

      if (result.type === "success") {
      } else if (result.type === "cancel") {
        toast.error("You closed the payment window.", "Payment Cancelled");
      }
    });
  }

  const driverDropdown = useDropdown(140, 40);
  const genderDropdown = useDropdown(180, 40);
  const languageDropdown = useDropdown(310, 40);

  const { openLink } = useExternalLink();
  return (
    <ScrollViewContainer
      keyboardAware
      keyboardOffset={80}
      bottomContentPadding={50}
      contentContainerStyle={{ gap: 10, paddingVertical: 10 }}
      outsideScrollViewContent={
        <>
          <DropdownModal state={driverDropdown}>
            <AirportDropdown
              title="Select Option"
              items={[
                { code: "Yes", label: "Yes" },
                { code: "No", label: "No" },
              ]}
              onSelect={(code: any) => {
                setDriverDrop(code);
                driverDropdown.close();
              }}
              onClose={driverDropdown.close}
              maxHeight={140}
            />
          </DropdownModal>

          <DropdownModal state={genderDropdown}>
            <AirportDropdown
              title="Select Gender"
              items={[
                { code: "Male", label: "Male" },
                { code: "Female", label: "Female" },
                { code: "Rather not say", label: "Rather not say" },
              ]}
              onSelect={(code: any) => {
                setGender(code);
                genderDropdown.close();
              }}
              onClose={genderDropdown.close}
              maxHeight={180}
            />
          </DropdownModal>

          <DropdownModal state={languageDropdown}>
            <AirportDropdown
              title="Select Language"
              items={BOOKING_LANGUAGE_OPTIONS}
              labelKey="bookingLabel"
              onSelect={(code: any) => {
                setLanguage(code);
                languageDropdown.close();
              }}
              onClose={languageDropdown.close}
              maxHeight={310}
            />
          </DropdownModal>

          <DatePickerModal
            visible={showFlightDatePicker}
            date={flightDate}
            minDate={new Date()}
            onClose={() => setShowFlightDatePicker(false)}
            onSelect={d => setFlightDate(d)}
          />

          {(() => {
            const flightMissing = !flightNo || !flightNo.trim() || !selectedAirline || !selectedAirline.trim() || !flightDate || !isValidFlightTime(flightTime);
            const passengerMissing = !isPassengerValid;
            const proceedDisabled = (currentStep === "Flight" && flightMissing) || (currentStep === "Passenger" && passengerMissing);

            return (
              <>
                {currentStep !== "Checkout" && (
                  <KeyboardStickyFooter>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      disabled={proceedDisabled}
                      style={[styles.proceedButton, proceedDisabled && { opacity: 0.6 }]}
                      onPress={() => {
                        if (currentStep === "Flight") {
                          if (!validateDriverFields()) return;
                          if (flightMissing) {
                            Alert.alert("Incomplete", "Please fill flight number, airline, date and a valid time (HH:MM) before proceeding.");
                            return;
                          }

                          setShowFlight(false);
                          setCurrentStep("Passenger");
                        } else if (currentStep === "Passenger") {
                          if (passengerMissing) {
                            Alert.alert("Incomplete", "Please complete confirmation number, name, age, language, valid email and phone before proceeding.");
                            return;
                          }

                          setCurrentStep("Checkout");
                        }
                      }}
                    >
                      <AppText style={styles.proceedButtonText}>Proceed</AppText>
                    </TouchableOpacity>
                  </KeyboardStickyFooter>
                )}
              </>
            );
          })()}
        </>
      }
    >
      {/* ===== FLIGHT FORM ===== */}
      {showFlight && (
        <Animated.View style={[styles.formContainer]}>
          <AppText style={styles.sectionHeading}>Departure Flight Information</AppText>

          {/* Flight Number */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Flight No</AppText>
            <AppTextInput
              placeholder="Enter flight number"
              placeholderTextColor="#94A3B8"
              style={styles.textInput}
              value={flightNo}
              onChangeText={setFlightNo}
            />
          </View>

          {/* Airline */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Airline</AppText>
            <AppTextInput
              placeholder="Enter Airline"
              placeholderTextColor="#94A3B8"
              style={styles.textInput}
              value={selectedAirline}
              onChangeText={setSelectedAirline}
            />
          </View>

          {/* Flight Date */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Flight Date</AppText>
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.dropdownButton}
              onPress={() => {
                setShowFlightDatePicker(true);
              }}
            >
              <AppText style={[styles.dropdownText, { color: flightDate ? "#0F172A" : "#94A3B8" }]}>
                {flightDate
                  ? flightDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })
                  : "Select flight date"}
              </AppText>
              <Image source={require("@/assets/icons/calendar.png")} style={[styles.dropdownIcon, { width: 18, height: 18 }]} />
            </TouchableOpacity>
          </View>

          {/* Flight Time */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Flight Time</AppText>
            <View style={styles.timeRow}>
              <AppTextInput
                placeholder="HH:MM"
                placeholderTextColor="#94A3B8"
                style={[styles.textInput, { flex: 1, marginRight: 10 }]}
                value={flightTime}
                onChangeText={text => {
                  let cleaned = text.replace(/[^0-9]/g, "");
                  if (cleaned.length > 2) cleaned = cleaned.slice(0, 2) + ":" + cleaned.slice(2, 4);
                  const [h, m] = cleaned.split(":");
                  if (h && parseInt(h, 10) > 12) cleaned = "12" + (m ? ":" + m : "");
                  if (m && parseInt(m, 10) > 59) cleaned = h + ":59";
                  if (cleaned.length > 5) cleaned = cleaned.slice(0, 5);
                  setFlightTime(cleaned);
                }}
                keyboardType="numeric"
                maxLength={5}
              />

              <TouchableOpacity
                activeOpacity={0.8}
                style={[styles.amPmButton, ampm === "AM" ? styles.amActive : styles.pmActive]}
                onPress={() => setAmpm(prev => (prev === "AM" ? "PM" : "AM"))}
              >
                <AppText style={styles.amPmText}>{ampm}</AppText>
              </TouchableOpacity>
            </View>
          </View>

          {/* Driver Drop Dropdown */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Do you have a driver dropping you off at the airport?</AppText>
            <TouchableOpacity ref={driverDropdown.triggerRef} activeOpacity={0.9} onPress={driverDropdown.toggle} style={styles.dropdownButton}>
              <AppText style={[styles.dropdownText, { color: driverDrop ? "#0F172A" : "#94A3B8" }]}>{driverDrop ?? "Select Option"}</AppText>
              <Image source={require("@/assets/icons/chevron-down.png")} style={styles.dropdownIcon} />
            </TouchableOpacity>
          </View>

          {driverDrop === "Yes" && (
            <Animated.View style={{ marginTop: 10 }}>
              <View style={{ marginTop: 10 }}>
                <AppTextInput
                  placeholder="Company Name"
                  placeholderTextColor="#94A3B8"
                  style={styles.textInput}
                  value={driverCompany}
                  onChangeText={setDriverCompany}
                />
                <AppTextInput
                  placeholder="Confirm Number"
                  placeholderTextColor="#94A3B8"
                  style={[styles.textInput, { marginTop: 10 }]}
                  value={driverNumber}
                  onChangeText={text => setDriverNumber(text.replace(/[^0-9]/g, ""))}
                  keyboardType="phone-pad"
                />
                <AppTextInput
                  placeholder="Driver Name"
                  placeholderTextColor="#94A3B8"
                  style={[styles.textInput, { marginTop: 10 }]}
                  value={driverName}
                  onChangeText={setDriverName}
                />
                <AppTextInput
                  placeholder="Contact Details"
                  placeholderTextColor="#94A3B8"
                  style={[styles.textInput, { marginTop: 10 }]}
                  value={driverContact}
                  onChangeText={text => setDriverContact(text.replace(/[^0-9]/g, ""))}
                />
              </View>
            </Animated.View>
          )}
        </Animated.View>
      )}

      {/* ===== PASSENGER FORM ===== */}
      {currentStep === "Passenger" && (
        <Animated.View style={[styles.formContainer]}>
          <AppText style={styles.sectionHeading}>Passenger Details</AppText>
          <AppText style={styles.formSubLabel}>Primary Passenger (Contact Person)</AppText>

          {/* ===== Passenger Details Form Fields ===== */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>PNR/Airline Confirmation Number</AppText>
            <AppTextInput
              placeholder="Enter confirmation number"
              placeholderTextColor="#94A3B8"
              style={styles.textInput}
              value={confirmationNumber}
              onChangeText={setConfirmationNumber}
            />
          </View>

          {/* First Name */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>First Name</AppText>
            <AppTextInput
              placeholder="Enter your first name"
              placeholderTextColor="#94A3B8"
              style={styles.textInput}
              value={firstName}
              onChangeText={setFirstName}
            />
          </View>

          {/* Last Name */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Last Name</AppText>
            <AppTextInput
              placeholder="Enter your last name"
              placeholderTextColor="#94A3B8"
              style={styles.textInput}
              value={lastName}
              onChangeText={setLastName}
            />
          </View>

          {/* Gender Dropdown */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Gender</AppText>
            <TouchableOpacity ref={genderDropdown.triggerRef} activeOpacity={0.9} style={styles.dropdownButton} onPress={genderDropdown.toggle}>
              <AppText style={[styles.dropdownText, { color: gender ? "#0F172A" : "#94A3B8" }]}> {gender || "Select your gender"} </AppText>
              <Image source={require("@/assets/icons/chevron-down.png")} style={styles.dropdownIcon} />
            </TouchableOpacity>
          </View>

          {/* Age */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Age</AppText>
            <AppTextInput
              placeholder="Enter your age"
              placeholderTextColor="#94A3B8"
              style={styles.textInput}
              keyboardType="numeric"
              value={age}
              onChangeText={text => setAge(text.replace(/[^0-9]/g, ""))}
            />
          </View>

          {/* Language */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Language</AppText>
            <TouchableOpacity ref={languageDropdown.triggerRef} activeOpacity={0.9} style={styles.dropdownButton} onPress={languageDropdown.toggle}>
              <AppText style={[styles.dropdownText, { color: language ? "#0F172A" : "#94A3B8" }]}>
                {language ? BOOKING_LANGUAGE_OPTIONS.find((l: any) => l.code === language)?.bookingLabel : "Select Language"}
              </AppText>
              <Image source={require("@/assets/icons/chevron-down.png")} style={styles.dropdownIcon} />
            </TouchableOpacity>
          </View>

          {/* Email */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Email Address</AppText>
            <AppTextInput
              placeholder="Enter your email address"
              placeholderTextColor="#94A3B8"
              style={styles.textInput}
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* Phone */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Phone Number</AppText>
            <AppTextInput
              placeholder="+1- 123-456-7890"
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              style={styles.textInput}
              value={phone}
              onChangeText={text => setPhone(text.replace(/[^0-9]/g, ""))}
            />
          </View>

          {/* Note */}
          <View style={styles.formField}>
            <AppText style={styles.formLabel}>Note</AppText>
            <AppTextInput
              placeholder="Enter your note"
              placeholderTextColor="#94A3B8"
              style={[styles.textInput, { height: 80, textAlignVertical: "top" }]}
              multiline
              value={note}
              onChangeText={setNote}
            />
          </View>
        </Animated.View>
      )}

      {/* ===== CHECKOUT STEP ===== */}
      {currentStep === "Checkout" && (
        <Animated.View style={[styles.formContainer]}>
          <AppText style={styles.sectionHeading}>Booking Information</AppText>

          {/* ===== Book Information ===== */}
          <View style={styles.bookingInfoCard}>
            <View style={styles.bookingInfoRow}>
              <AppText style={styles.infoLabel}>PNR/Airline Confirmation Number</AppText>
              <AppText style={styles.infoValue}>{confirmationNumber || "—"}</AppText>
            </View>
            <View style={styles.bookingInfoRow}>
              <AppText style={styles.infoLabel}>Name</AppText>
              <AppText style={styles.infoValue}>{firstName && lastName ? `${firstName} ${lastName}` : "—"}</AppText>
            </View>
            <View style={styles.bookingInfoRow}>
              <AppText style={styles.infoLabel}>Email</AppText>
              <AppText style={styles.infoValue}>{email || "—"}</AppText>
            </View>
            <View style={styles.bookingInfoRow}>
              <AppText style={styles.infoLabel}>Phone</AppText>
              <AppText style={styles.infoValue}>{phone || "—"}</AppText>
            </View>
            {note ? (
              <View style={styles.bookingInfoRow}>
                <AppText style={styles.infoLabel}>Note</AppText>
                <AppText style={styles.noteinfoValue}>{note}</AppText>
              </View>
            ) : null}
          </View>

          {/* ===== Cancellation Policy ===== */}
          <View style={[styles.infoCard, { backgroundColor: "#F8FAFC" }]}>
            <View style={styles.policyContainer}>
              <Image source={require("@/assets/icons/info.png")} resizeMode="contain" style={styles.policyIcon} />
              <View style={{ flex: 1 }}>
                <AppText style={styles.policyTitle}>Cancellation Policy</AppText>
                <AppText style={styles.policyText}>
                  Cancellations made less than 24 hours before scheduled pickup will not be refunded. Please contact customer support if you need to reschedule
                  your ride.
                </AppText>
              </View>
            </View>
          </View>

          {/* ===== Summary ===== */}
          <AppText style={styles.summaryHeading}>Summary</AppText>
          <View style={styles.infoCard}>
            <AppText style={styles.sectionHeading}>Reservation Details</AppText>
            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Reservation Type</AppText>
              <AppText style={styles.infoValue}>{bookingData.reservationType || "—"}</AppText>
            </View>
            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Airport</AppText>
              <AppText style={styles.infoValue}>{bookingData.airport.name || "—"}</AppText>
            </View>
            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Adults</AppText>
              <AppText style={styles.infoValue}>{bookingData.adults ? `${bookingData.adults}` : "—"}</AppText>
            </View>
            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Children</AppText>
              <AppText style={styles.infoValue}>{bookingData.children ? `${bookingData.children}` : "0"}</AppText>
            </View>
            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Infant</AppText>
              <AppText style={styles.infoValue}>{bookingData.infant ? `${bookingData.infant}` : "0"}</AppText>
            </View>

            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Bags</AppText>
              <AppText style={styles.infoValue}>{bookingData.bags ? `${bookingData.bags}` : "0"}</AppText>
            </View>
            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Pets</AppText>
              <AppText style={styles.infoValue}>{bookingData.pets ? `${bookingData.pets}` : "0"}</AppText>
            </View>
          </View>
          <View style={styles.infoCard}>
            <AppText style={styles.sectionHeading}>Departure Flight Information</AppText>
            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Flight No</AppText>
              <AppText style={styles.infoValue}>{flightNo || "—"}</AppText>
            </View>
            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Airline</AppText>
              <AppText style={styles.infoValue}>{selectedAirline || "—"}</AppText>
            </View>
            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Flight Type</AppText>
              <AppText style={styles.infoValue}>{bookingData.flightType ? `${bookingData.flightType}` : "—"}</AppText>
            </View>
            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Flight Date</AppText>
              <AppText style={styles.infoValue}>
                {flightDate
                  ? flightDate.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "—"}
              </AppText>
            </View>
            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Flight Time</AppText>
              <AppText style={styles.infoValue}>{flightTime ? `${flightTime} ${ampm}` : "—"}</AppText>
            </View>
            <View style={styles.driverInfoRow}>
              <AppText style={styles.infoLabel}>Do you have a driver dropping you off at the airport?</AppText>
              <AppText style={styles.infoValue}>{driverDrop || "—"}</AppText>
            </View>

            {driverDrop === "Yes" && (
              <>
                <View style={styles.infoRow}>
                  <AppText style={styles.infoLabel}>Company Name</AppText>
                  <AppText style={styles.infoValue}>{driverCompany || "—"}</AppText>
                </View>
                <View style={styles.infoRow}>
                  <AppText style={styles.infoLabel}>Company Number</AppText>
                  <AppText style={styles.infoValue}>{driverNumber || "—"}</AppText>
                </View>
                <View style={styles.infoRow}>
                  <AppText style={styles.infoLabel}>Driver Name</AppText>
                  <AppText style={styles.infoValue}>{driverName || "—"}</AppText>
                </View>
                <View style={styles.infoRow}>
                  <AppText style={styles.infoLabel}>Contact Details</AppText>
                  <AppText style={styles.infoValue}>{driverContact || "—"}</AppText>
                </View>
              </>
            )}
          </View>

          {/* ===== Price Breakdown ===== */}
          <View style={styles.infoCard}>
            <AppText style={styles.infoHeading}>Price Details</AppText>
            <View style={styles.infoRow}>
              <AppText style={styles.infoLabel}>Service Amount</AppText>
              <AppText style={styles.infoValue}>{priceLabel}</AppText>
            </View>

            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <AppText style={[styles.infoLabel, { fontWeight: "700" }]}>Total</AppText>
              <AppText style={[styles.infoValue, { fontWeight: "700" }]}>{priceLabel}</AppText>
            </View>
          </View>

          {/* Terms and Pay Button */}
          <View style={[styles.infoCard, { backgroundColor: "#F8FAFC" }]}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Pressable onPress={() => setAgreed(!agreed)} style={[styles.checkbox, agreed && { backgroundColor: "#001A24", borderColor: "#001A24" }]}>
                {agreed && (
                  <View
                    style={{
                      width: 6,
                      height: 12,
                      borderRightWidth: 2,
                      borderBottomWidth: 2,
                      bottom: 2,
                      borderColor: "#FFF",
                      transform: [{ rotate: "45deg" }],
                    }}
                  />
                )}
              </Pressable>
              <AppText style={[styles.policyNote, { flexShrink: 1 }]}>
                By clicking pay, I accept the Worldwide Greeter <AppText style={{ fontWeight: "bold" }}>Terms & Conditions</AppText> and{" "}
                <AppText onPress={() => openLink(PRIVACY_POLICY_URL)} style={{ fontWeight: "bold" }}>
                  Privacy Policy
                </AppText>
                .
              </AppText>
            </View>
            <TouchableOpacity
              activeOpacity={0.85}
              style={[styles.proceedButton, { marginTop: 14, backgroundColor: "#001A24", opacity: agreed ? 1 : 0.6 }]}
              disabled={!agreed || isLoading}
              onPress={() => {
                if (!isValidFlightTime(flightTime)) {
                  Alert.alert("Invalid Time", "Flight time must be in HH:MM format.");
                  return;
                }

                if (!isPassengerValid) {
                  Alert.alert("Incomplete", "Please complete confirmation number, name, age, language, valid email and phone before paying.");
                  return;
                }

                const [hour, minute] = flightTime.split(":");

                const payload = transformBookingPayload({
                  reservationType: bookingData.reservationType,
                  serviceType: bookingData.service,
                  airport: bookingData.airport,
                  flightType: bookingData.flightType,
                  flightDate,
                  flightNo,
                  airline: selectedAirline,
                  time: { ampm, hour, minute },
                  hasDriver: driverDrop,
                  companyName: driverCompany,
                  confirmNumber: driverNumber,
                  driverName,
                  contactDetails: driverContact,
                  firstName,
                  lastName,
                  gender,
                  age,
                  language,
                  email,
                  phone,
                  note,
                  confirmationNumber,
                  adults: bookingData.adults,
                  children: bookingData.children,
                  infant: bookingData.infant,
                  bags: bookingData.bags,
                  pets: bookingData.pets,
                  packageTier,
                });
                payBooking(payload);
              }}
            >
              <AppText style={styles.proceedButtonText}>{isLoading ? "Generating Payment Link..." : "Pay for Booking"}</AppText>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </ScrollViewContainer>
  );
}

const styles = StyleSheet.create({
  progressRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6, width: "100%" },
  progressStep: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#D8d8d8d8",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 6,
  },
  progressStepActive: { backgroundColor: "#47B0F3" },
  stepIcon: { width: 15, height: 15, tintColor: "#CBD5E1" },
  stepIconActive: { tintColor: "#FFFFFF" },
  stepIconInactive: { tintColor: "#FFFFFF" },
  stepText: { fontSize: 13, fontWeight: "600" },
  stepTextActive: { color: "#FFFFFF" },
  stepTextInactive: { color: "#FFFFFF" },
  stepDivider: { width: 15, height: 1, backgroundColor: "rgba(255,255,255,0.3)" },
  formContainer: {
    backgroundColor: "#F1F5F9",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 20,
    gap: 12,
  },
  sectionHeading: { color: "#0F172A", fontWeight: "700", fontSize: 16 },
  formField: {},
  formLabel: { color: "#0F172A", fontWeight: "600", marginBottom: 6, fontSize: 14 },
  textInput: {
    backgroundColor: "white",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#0F172A",
  },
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
  dropdownText: { color: "#475569", fontSize: 14 },
  dropdownIcon: { width: 22, height: 14, tintColor: "#475569" },
  timeRow: { flexDirection: "row", alignItems: "center", flex: 1 },
  amPmButton: {
    width: 55,
    height: 40,
    borderRadius: 10,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },
  amPmText: { fontSize: 14, fontWeight: "600", color: "#FFFFFF" },
  amActive: { backgroundColor: "#47B0F3", borderColor: "#47B0F3" },
  pmActive: { backgroundColor: "#47B0F3", borderColor: "#47B0F3" },
  proceedButton: {
    backgroundColor: "#0F172A",
    width: "90%",
    alignSelf: "center",
    paddingVertical: 14,
    borderRadius: 15,
    marginTop: 0,
    marginBottom: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  proceedButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600", letterSpacing: 0.3 },
  formSubLabel: { color: "#475569", fontWeight: "500", fontSize: 13, marginBottom: 10 },
  infoCard: { backgroundColor: "#F1F5F9", borderRadius: 14, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: "#E2E8F0" },
  infoHeading: { fontSize: 15, fontWeight: "700", color: "#0F172A", marginBottom: 10 },
  infoRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  infoLabel: { color: "#475569", fontSize: 13, flex: 1 },
  infoValue: { color: "#374758", fontWeight: "600", fontSize: 13, textAlign: "right", flex: 1, marginTop: 4 },
  divider: { height: 1, backgroundColor: "#E2E8F0", marginVertical: 8 },
  policyContainer: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  policyIcon: { width: 18, height: 18, tintColor: "#FACC15", marginTop: 2 },
  policyTitle: { fontWeight: "700", fontSize: 14, color: "#0F172A", marginBottom: 2 },
  policyText: { color: "#475569", fontSize: 13, lineHeight: 18 },
  policyNote: { fontSize: 14, color: "#475569" },
  bookingInfoCard: { padding: 14, marginBottom: 14 },
  bookingInfoRow: {
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    marginBottom: 6,
    borderColor: "#E2E8F0",
    borderBottomWidth: 1,
    paddingBottom: 6,
  },
  summaryHeading: {
    color: "#0F172A",
    fontWeight: "700",
    fontSize: 18,
    marginBottom: 16,
    borderColor: "#E2E8F0",
    borderBottomWidth: 2,
    paddingTop: 6,
    paddingBottom: 6,
  },
  driverInfoRow: {
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    marginBottom: 10,
    borderColor: "#E2E8F0",
    borderTopWidth: 2,
    paddingBottom: 6,
    paddingTop: 12,
    marginTop: 12,
  },
  noteinfoValue: { color: "#0F172A", fontWeight: "600", fontSize: 13, textAlign: "left", flex: 1, marginTop: 4 },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: "#6B7280",
    borderRadius: 2,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
});
