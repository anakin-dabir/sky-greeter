import React, { useEffect, useRef, useState } from "react";
import { View, Text, TouchableOpacity, Image, StyleSheet, SafeAreaView, ScrollView, Platform, Animated, TextInput } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { wp, hp, normalize } from "@/utils/responsive";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
import { BackHandler } from "react-native";
import LottieView from "lottie-react-native";
import { AppText } from "@/components";

export default function ProfileSetup() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [step, setStep] = useState(1);
  const totalSteps = 3;

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [dob, setDob] = useState<Date | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  // Mock data
  const fullName = "Tayyab Kamboh";
  const initials = fullName
    .split(" ")
    .map(n => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();

  // 🔹 Animated Progress Bar
  const progressAnim = useRef(new Animated.Value((1 / totalSteps) * 100)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: (step / totalSteps) * 100,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [step]);

  useEffect(() => {
    const onBackPress = () => {
      if (step > 1) {
        handleBack();
        return true; // prevent default system behavior
      } else {
        router.push("/auth/login");
        return true;
      }
    };

    const subscription = BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () => subscription.remove();
  }, [step]);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      alert("Permission required to access gallery!");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets.length > 0) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const handleContinue = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      router.push("/dashboard");
    }
  };

  const handleBack = () => {
    if (step === 1) {
      router.push("/auth/login");
    } else {
      setStep(step - 1);
    }
  };

  const [selectedDestinations, setSelectedDestinations] = useState<string[]>([]);

  const DESTINATIONS = [
    { name: "Paris", image: require("@/assets/icons/destinations/paris.png") },
    { name: "Amsterdam", image: require("@/assets/icons/destinations/amsterdam.png") },
    { name: "Singapore", image: require("@/assets/icons/destinations/singapore.png") },
    { name: "Rio de Janeiro", image: require("@/assets/icons/destinations/rio.png") },
    { name: "New York City", image: require("@/assets/icons/destinations/nyc.png") },
    { name: "Hong Kong", image: require("@/assets/icons/destinations/hk.png") },
    { name: "Barcelona", image: require("@/assets/icons/destinations/barcelona.png") },
    { name: "Los Angeles", image: require("@/assets/icons/destinations/la.png") },
    { name: "Tokyo", image: require("@/assets/icons/destinations/tokyo.png") },
    { name: "Rome", image: require("@/assets/icons/destinations/rome.png") },
    { name: "Marrakech", image: require("@/assets/icons/destinations/marrakech.png") },
    { name: "Denver", image: require("@/assets/icons/destinations/denver.png") },
    { name: "Texas", image: require("@/assets/icons/destinations/texas.png") },
  ];

  const [selectedFoods, setSelectedFoods] = useState<string[]>([]);

  const FOOD_OPTIONS = [
    { name: "Vegetarian", image: require("@/assets/icons/food/vegetarian.png") },
    { name: "Vegan", image: require("@/assets/icons/food/vegan.png") },
    { name: "Gluten-Free", image: require("@/assets/icons/food/glutenfree.png") },
    { name: "Dairy-Free", image: require("@/assets/icons/food/dairyfree.png") },
    { name: "Nut-Free", image: require("@/assets/icons/food/nutfree.png") },
    { name: "Pescatarian", image: require("@/assets/icons/food/pescatarian.png") },
    { name: "Japanese", image: require("@/assets/icons/food/japanese.png") },
    { name: "American", image: require("@/assets/icons/food/american.png") },
    { name: "Mediterranean", image: require("@/assets/icons/food/mediterranean.png") },
    { name: "Low-Fat", image: require("@/assets/icons/food/lowfat.png") },
    { name: "Mexican", image: require("@/assets/icons/food/mexican.png") },
    { name: "Low-Carb", image: require("@/assets/icons/food/lowcarb.png") },
  ];

  const toggleFood = (name: string) => {
    setSelectedFoods(prev => (prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]));
  };

  const toggleDestination = (name: string) => {
    setSelectedDestinations(prev => (prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]));
  };

  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);

  const AIRLINES = [
    { name: "British Airways", image: require("@/assets/icons/airlines/ba.png") },
    { name: "KLM Royal Dutch Airlines", image: require("@/assets/icons/airlines/klm.png") },
    { name: "Air France", image: require("@/assets/icons/airlines/airfrance.png") },
    { name: "Lufthansa", image: require("@/assets/icons/airlines/lufthansa.png") },
    { name: "Aer Lingus", image: require("@/assets/icons/airlines/aerlingus.png") },
    { name: "La Compagnie", image: require("@/assets/icons/airlines/lacompagnie.png") },
    { name: "Emirates", image: require("@/assets/icons/airlines/emirates.png") },
    { name: "Gulf Air", image: require("@/assets/icons/airlines/gulf.png") },
    { name: "ANA (All Nippon Airways)", image: require("@/assets/icons/airlines/ana.png") },
    { name: "EVA Air", image: require("@/assets/icons/airlines/eva.png") },
    { name: "LATAM, Avianca, Copa Airlines", image: require("@/assets/icons/airlines/latam.png") },
    { name: "Turkish Airlines", image: require("@/assets/icons/airlines/turkish.png") },
    { name: "Royal Jordanian", image: require("@/assets/icons/airlines/royaljordanian.png") },
    { name: "Norse Atlantic Airways", image: require("@/assets/icons/airlines/norse.png") },
    { name: "Level — Low-cost transatlantic flights", image: require("@/assets/icons/airlines/level.png") },
  ];

  const toggleAirline = (name: string) => {
    setSelectedAirlines(prev => (prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]));
  };

  return (
    <SafeAreaView style={[styles.container, { paddingBottom: insets.bottom + 10 }]}>
      {/* 🔹 Top Progress Section */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBarBackground}>
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ["0%", "100%"],
                }),
              },
            ]}
          />
        </View>
        <AppText style={styles.progressText}>
          {step} / {totalSteps}
        </AppText>
      </View>

      {/* 🔹 Animated Content Wrapper */}
      <View style={styles.contentContainer}>
        {/* STEP 1 */}
        {step === 1 && (
          <>
            <AppText style={styles.heading}>Touch Your Profile</AppText>
            <AppText style={styles.subheading}>Enhance your profile with a personal touch—rest assured, your data will be securely stored.</AppText>

            {/* Profile Image Picker */}
            <View style={styles.avatarContainer}>
              <TouchableOpacity onPress={pickImage} activeOpacity={0.8}>
                <View>
                  {profileImage ? (
                    <Image source={{ uri: profileImage }} style={styles.avatar} />
                  ) : (
                    <View style={styles.avatarPlaceholder}>
                      <AppText style={styles.initials}>{initials}</AppText>
                    </View>
                  )}
                  <View style={styles.cameraIconContainer}>
                    <Image source={require("@/assets/icons/camera.png")} style={styles.cameraIcon} />
                  </View>
                </View>
              </TouchableOpacity>
            </View>

            {/* Date of Birth */}
            <View style={styles.inputBox}>
              <AppText style={styles.inputLabel}>Date of Birth</AppText>
              <TouchableOpacity style={styles.disabledField} onPress={() => setShowPicker(true)}>
                <AppText style={styles.disabledText}>{dob ? dob.toLocaleDateString() : "DD/MM/YYYY"}</AppText>
                <Image source={require("@/assets/icons/calendar.png")} style={styles.calendarIcon} />
              </TouchableOpacity>

              {showPicker && (
                <DateTimePicker
                  value={dob || new Date()}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={(event, selectedDate) => {
                    setShowPicker(false);
                    if (selectedDate) setDob(selectedDate);
                  }}
                />
              )}
            </View>
          </>
        )}

        {/* STEP 2 */}
        {/* {step === 2 && ( */}
        {/* <> */}
        {/* <AppText style={styles.heading}>Tailor Your Journey</AppText>
            <AppText style={styles.subheading}>
              Share your favorite travel destination, or feel free to bypass this step and dive into a world of endless possibilities.
            </AppText> */}

        {/* Destination Chips */}
        {/* <View style={styles.destinationsGrid}>
              {DESTINATIONS.map((item, index) => {
                const selected = selectedDestinations.includes(item.name);
                return (
                  <TouchableOpacity
                    key={index}
                    style={[styles.destinationChip, selected && styles.selectedChip]}
                    activeOpacity={0.8}
                    onPress={() => toggleDestination(item.name)}
                  >
                    <Image source={item.image} style={styles.destinationImage} />
                    <AppText
                      style={[styles.destinationText, selected && styles.selectedText]}
                    >
                      {item.name}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View> */}

        {/* </> */}
        {/* )} */}

        {/* STEP 3 */}
        {/* {step === 3 && ( */}
        {/* <> */}
        {/* <AppText style={styles.heading}>Dine Your Way</AppText>
            <AppText style={styles.subheading}>
              Customize your in-flight meals or skip to choose the standard options if you prefer.
            </AppText> */}

        {/* Food Preference Chips */}
        {/* <View style={styles.destinationsGrid}>
              {FOOD_OPTIONS.map((item, index) => {
                const selected = selectedFoods.includes(item.name);
                return (
                  <TouchableOpacity
                    key={index}
                    style={[styles.destinationChip, selected && styles.selectedChip]}
                    activeOpacity={0.8}
                    onPress={() => toggleFood(item.name)}
                  >
                    <Image source={item.image} style={styles.destinationImage} />
                    <AppText style={[styles.destinationText, selected && styles.selectedText]}>
                      {item.name}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View> */}
        {/* </> */}
        {/* )} */}

        {/* STEP 4 - Fly Your Way */}
        {/* {step === 4 && ( */}
        {/* <> */}
        {/* <AppText style={styles.heading}>Fly Your Way</AppText>
            <AppText style={styles.subheading}>
              Select your favorite airlines, or feel free to explore various options if you're flexible.
            </AppText>

            <ScrollView
              style={{ width: "100%", maxHeight: hp(60) }}
              contentContainerStyle={{ paddingBottom: hp(2) }}
              showsVerticalScrollIndicator={false}
            >
              {AIRLINES.map((item, index) => {
                const selected = selectedAirlines.includes(item.name);

                return (
                  <TouchableOpacity
                    key={index}
                    activeOpacity={0.7}
                    onPress={() => toggleAirline(item.name)}
                    style={[
                      styles.airlineRow,
                      selected && styles.airlineRowSelected
                    ]}
                  > */}
        {/* Logo */}
        {/* <Image source={item.image} style={styles.airlineLogo} /> */}

        {/* Airline Name */}
        {/* <AppText style={styles.airlineName}>{item.name}</AppText> */}

        {/* Right-side check mark if selected */}
        {/* {selected && (
                      <Image
                        source={require("@/assets/icons/check.png")}
                        style={styles.checkIcon}
                        resizeMode="contain"
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </>
        )} */}

        {/* STEP 2 - Terms and Conditions */}
        {step === 2 && (
          <>
            <AppText style={styles.heading}>Terms and Conditions</AppText>
            <AppText style={styles.subheading}>KIndly accept our terms and conditions to ensure a seamless experience.</AppText>
            <ScrollView style={{ width: "100%", maxHeight: hp(60) }} contentContainerStyle={{ paddingBottom: hp(2) }} showsVerticalScrollIndicator={false}>
              {/* --------- TERMS CONTENT --------- */}
              <AppText style={styles.label}>
                Effective Date: <AppText style={styles.placeholder}>2025-09-01</AppText>
              </AppText>
              <AppText style={styles.label}>
                Last Updated: <AppText style={styles.placeholder}>2025-09-01</AppText>
              </AppText>

              <AppText style={styles.paragraph}>
                Welcome to <AppText style={styles.bold}>Worldwide Greeter</AppText> (“Company”, “we”, “our”, or “us”). By accessing or using our services, website, or
                mobile application (“Services”), you agree to comply with and be bound by these Terms and Conditions (“Terms”). Please read them carefully
                before using our Services.
              </AppText>

              <AppText style={styles.sectionTitle}>1. Acceptance of Terms</AppText>
              <AppText style={styles.paragraph}>
                By using our Services, you agree to these Terms and all applicable laws and regulations. If you do not agree, you must not use our Services.
              </AppText>

              <AppText style={styles.sectionTitle}>2. Services Provided</AppText>
              <AppText style={styles.paragraph}>Worldwide Greeter provides airport assistance solutions including but not limited to:</AppText>
              <View style={{ marginLeft: 10 }}>
                <AppText style={styles.bullet}>• Meet & Greet services</AppText>
                <AppText style={styles.bullet}>• Fast Track security assistance</AppText>
                <AppText style={styles.bullet}>• VIP Lounge Access</AppText>
                <AppText style={styles.bullet}>• Luggage handling services</AppText>
                <AppText style={styles.bullet}>• Flight connection support</AppText>
                <AppText style={styles.bullet}>• Ground transportation coordination</AppText>
              </View>

              <AppText style={[styles.paragraph, { marginTop: 10 }]}>Services may vary by location and availability.</AppText>

              <AppText style={styles.sectionTitle}>3. User Responsibilities</AppText>
              <AppText style={styles.paragraph}>When using our Services, you agree to:</AppText>
              <View style={{ marginLeft: 10 }}>
                <AppText style={styles.bullet}>• Provide accurate and up-to-date personal information.</AppText>
                <AppText style={styles.bullet}>• Arrive at the designated meeting points on time.</AppText>
                <AppText style={styles.bullet}>• Comply with airport security and airline regulations.</AppText>
                <AppText style={styles.bullet}>• Respect our staff and third-party service providers.</AppText>
              </View>

              <AppText style={styles.sectionTitle}>4. Bookings & Payments</AppText>
              <View style={{ marginLeft: 10 }}>
                <AppText style={styles.bullet}>• All bookings must be confirmed through our platform or authorized partners.</AppText>
                <AppText style={styles.bullet}>• Full payment is required at the time of booking unless otherwise stated.</AppText>
                <AppText style={styles.bullet}>• Payments are accepted via [insert payment methods].</AppText>
                <AppText style={styles.bullet}>• Prices are subject to change without prior notice.</AppText>
              </View>

              <AppText style={styles.sectionTitle}>5. Cancellations & Refunds</AppText>
              <View style={{ marginLeft: 10 }}>
                <AppText style={styles.bullet}>• Cancellations made 24 hours or more before the scheduled service may qualify for a refund.</AppText>
                <AppText style={styles.bullet}>• Cancellations within 24 hours of service are non-refundable.</AppText>
                <AppText style={styles.bullet}>• Refunds will be processed within 7–10 business days.</AppText>
              </View>

              <AppText style={styles.sectionTitle}>6. Liability & Disclaimer</AppText>
              <View style={{ marginLeft: 10 }}>
                <AppText style={styles.bullet}>• Worldwide Greeter acts as a service facilitator and may work with third-party providers.</AppText>
                <AppText style={styles.bullet}>• We are not liable for flight delays, cancellations, lost luggage, or other airline/airport issues.</AppText>
                <AppText style={styles.bullet}>• Our liability is limited to the value of the service purchased.</AppText>
              </View>

              <AppText style={styles.sectionTitle}>7. Privacy & Data Protection</AppText>
              <AppText style={styles.paragraph}>
                Your personal information will be collected and used in accordance with our Privacy Policy. By using our Services, you consent to such
                collection and use.
              </AppText>

              <AppText style={styles.sectionTitle}>8. Prohibited Uses</AppText>
              <AppText style={styles.paragraph}>You agree not to:</AppText>
              <View style={{ marginLeft: 10 }}>
                <AppText style={styles.bullet}>• Use our Services for unlawful purposes.</AppText>
                <AppText style={styles.bullet}>• Disrupt or attempt to interfere with the operation of our Services.</AppText>
                <AppText style={styles.bullet}>• Misrepresent your identity or booking details.</AppText>
              </View>

              <AppText style={styles.sectionTitle}>9. Termination of Services</AppText>
              <AppText style={styles.paragraph}>We reserve the right to cancel or refuse service at our discretion, including cases of:</AppText>
              <View style={{ marginLeft: 10 }}>
                <AppText style={styles.bullet}>• Abusive behavior</AppText>
                <AppText style={styles.bullet}>• Violation of these Terms</AppText>
                <AppText style={styles.bullet}>• Safety or security concerns</AppText>
              </View>

              <AppText style={styles.sectionTitle}>10. Intellectual Property</AppText>
              <AppText style={styles.paragraph}>
                All content, logos, and materials related to Worldwide Greeter are protected by intellectual property laws. Unauthorized use is strictly prohibited.
              </AppText>

              <AppText style={styles.sectionTitle}>11. Governing Law</AppText>
              <AppText style={styles.paragraph}>
                These Terms are governed by the laws of the United States, without regard to conflict of law provisions.
              </AppText>

              <AppText style={styles.sectionTitle}>12. Changes to Terms</AppText>
              <AppText style={styles.paragraph}>
                We may update these Terms at any time. Continued use of our Services after changes indicates acceptance of the updated Terms.
              </AppText>

              <AppText style={styles.sectionTitle}>13. Contact Information</AppText>
              <AppText style={styles.paragraph}>For questions regarding these Terms, please contact us</AppText>
            </ScrollView>
          </>
        )}

        {/* STEP 3 - Success Screen */}
        {step === 3 && (
          <View style={styles.successContainer}>
            <LottieView source={require("@/assets/animations/success-check.json")} autoPlay loop={false} style={styles.successAnimation} />

            <AppText style={styles.successHeading}>You’re All Set 🎉</AppText>

            <AppText style={styles.successSubheading}>Embark on your Worldwide Greeter adventure. Book your greeter now and experience hassle-free travel!</AppText>
          </View>
        )}
      </View>

      {/* 🔹 Bottom Fixed Buttons */}
      <View style={[styles.bottomFixedContainer, { paddingBottom: insets.bottom > 0 ? insets.bottom : hp(2) }]}>
        {step === 1 ? (
          <TouchableOpacity style={styles.continueButtonSmall} activeOpacity={0.8} onPress={handleContinue}>
            <AppText style={styles.continueText}>Continue</AppText>
          </TouchableOpacity>
        ) : step === 4 ? (
          // ✅ Step 6 – only “Proceed to Dashboard”
          <TouchableOpacity style={styles.continueButtonSmall} activeOpacity={0.8} onPress={() => router.push("/dashboard")}>
            <AppText style={styles.continueText}>Proceed to Dashboard</AppText>
          </TouchableOpacity>
        ) : step === 2 ? (
          // ✅ Steps 2–5 – “Skip” + “Continue”
          <View style={styles.bottomButtons}>
            <TouchableOpacity style={[styles.skipButtonSmall, { marginRight: wp(3) }]} onPress={() => setStep(3)}>
              <AppText style={styles.skipText}>Skip</AppText>
            </TouchableOpacity>

            <TouchableOpacity style={styles.continueButtonSmall} activeOpacity={0.8} onPress={handleContinue}>
              <AppText style={styles.continueText}>Continue</AppText>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      {/* 🔹 Decorative Logo */}
      <Image
        source={require("@/assets/images/g-logo.png")}
        style={[
          styles.cornerLogo,
          {
            width: Math.min(wp(30), 180),
            height: Math.min(wp(33), 190),
            bottom: insets.bottom,
            left: 0,
            transform: [{ translateX: -wp(4) }, { translateY: hp(0.8) }],
          },
        ]}
        resizeMode="contain"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: wp(6),
  },
  progressContainer: {
    marginTop: hp(6),
    marginBottom: hp(1),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  progressBarBackground: {
    flex: 1,
    height: 5,
    backgroundColor: "#E2E8F0",
    borderRadius: 10,
    marginRight: 10,
  },
  progressBarFill: {
    height: 5,
    backgroundColor: "#0F172A",
    borderRadius: 10,
  },
  progressText: {
    fontSize: normalize(12),
    color: "#0F172A",
    fontWeight: "600",
  },
  contentContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: hp(4),
  },
  heading: {
    fontSize: normalize(20),
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: hp(0.8),
    alignSelf: "flex-start",
  },
  subheading: {
    textAlign: "left",
    color: "#475569",
    fontSize: normalize(13),
    marginBottom: hp(3),
    lineHeight: 18,
    alignSelf: "flex-start",
    width: "100%",
  },
  avatarContainer: {
    alignItems: "center",
    marginBottom: hp(3),
  },
  avatar: {
    width: wp(24),
    height: wp(24),
    borderRadius: wp(12),
    backgroundColor: "#CBD5E1",
  },
  avatarPlaceholder: {
    width: wp(24),
    height: wp(24),
    borderRadius: wp(12),
    backgroundColor: "#B0B8BB",
    alignItems: "center",
    justifyContent: "center",
  },
  initials: {
    fontSize: normalize(20),
    fontWeight: "700",
    color: "#FFFFFF",
  },
  cameraIconContainer: {
    position: "absolute",
    bottom: 4,
    right: 4,
    backgroundColor: "#0F172A",
    padding: 5,
    borderRadius: 50,
  },
  cameraIcon: {
    width: wp(3.5),
    height: wp(3.5),
    tintColor: "#fff",
  },
  inputBox: {
    width: "100%",
    marginBottom: hp(2),
  },
  inputLabel: {
    fontSize: normalize(13),
    color: "#0F172A",
    marginBottom: 6,
  },
  disabledField: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    backgroundColor: "#fff",
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.8),
  },
  disabledText: {
    color: "#0F172A",
    fontSize: normalize(14),
  },
  calendarIcon: {
    width: wp(4),
    height: wp(4),
    tintColor: "#475569",
  },
  continueButton: {
    backgroundColor: "#001A24",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: hp(3),
  },
  continueText: {
    fontSize: normalize(15),
    color: "#FFFFFF",
    fontWeight: "600",
  },
  cornerLogo: {
    position: "absolute",
    opacity: 0.5,
  },
  destinationsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    marginTop: hp(2.5),
  },

  destinationChip: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: 20,
    paddingHorizontal: wp(2.5),
    paddingVertical: hp(0.8),
    marginVertical: hp(0.8),
    marginRight: wp(3.5),
    backgroundColor: "transparent",
  },
  destinationImage: {
    width: wp(7),
    height: wp(7),
    borderRadius: wp(3.5),
    marginRight: wp(2.5),
  },

  destinationText: {
    fontSize: normalize(15),
    color: "#0F172A",
    fontWeight: "500",
  },
  selectedChip: {
    borderWidth: 1,
    borderColor: "#0F172A",
    backgroundColor: "#E9EEF5", // subtle gray-blue like figma
  },
  selectedText: {
    color: "#0F172A",
    fontWeight: "600",
  },
  skipButton: {
    flex: 1,
    backgroundColor: "#B0B8BB",
    borderRadius: 8,
    alignItems: "center",
    paddingVertical: 14,
  },
  skipText: {
    color: "#475569",
    fontWeight: "600",
  },
  continueButtonFlex: {
    flex: 1,
    backgroundColor: "#0F172A",
    borderRadius: 8,
    alignItems: "center",
    paddingVertical: 14,
  },
  bottomButtonsSingle: {
    width: "100%",
    marginTop: hp(4),
  },
  bottomFixedContainer: {
    position: "absolute",
    bottom: hp(2.5),
    left: wp(6),
    right: wp(6),
    zIndex: 1000000,
  },

  bottomButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  continueButtonSmall: {
    flex: 1,
    backgroundColor: "#0F172A",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp(1.8),
  },

  skipButtonSmall: {
    flex: 1,
    backgroundColor: "#E2E8F0",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp(1.8),
  },
  successContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingHorizontal: wp(6),
    marginTop: hp(10),
    width: "170%",
  },

  successAnimation: {
    width: wp(45),
    height: wp(45),
    marginBottom: hp(5),
  },

  successHeading: {
    fontSize: normalize(20),
    fontWeight: "700",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: hp(1.5),
    width: "85%",
    alignSelf: "center",
    flexWrap: "wrap",
  },

  successSubheading: {
    fontSize: normalize(14),
    color: "#475569",
    textAlign: "center",
    lineHeight: 22,
    width: "50%",
    alignSelf: "center",
    flexWrap: "wrap",
  },
  bullet: {
    fontSize: normalize(13),
    color: "#475569",
    marginBottom: hp(0.5),
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: normalize(15),
    fontWeight: "700",
    color: "#0F172A",
    marginTop: hp(2),
    marginBottom: hp(0.5),
  },
  paragraph: {
    fontSize: normalize(13),
    color: "#475569",
    lineHeight: 18,
    marginBottom: hp(1.2),
  },
  bold: {
    fontWeight: "700",
  },
  placeholder: {
    fontWeight: "600",
    color: "#0F172A",
  },
  label: {
    fontSize: normalize(12),
    fontWeight: "500",
    color: "#475569",
    marginBottom: hp(0.5),
  },
  // step4
  airlineRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 10,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "transparent",
  },
  airlineLogo: {
    width: 26,
    height: 26,
    marginRight: 12,
    borderRadius: 5,
  },
  airlineName: {
    fontSize: 14,
    color: "#0F172A",
    flex: 1,
  },
  checkIcon: {
    width: 12,
    height: 12,
  },
  airlineRowSelected: {
    backgroundColor: "#E4E9F1",
    borderColor: "#0F172A",
    borderWidth: 1,
    borderRadius: 20,
    padding: 5,
  },
  pinStepContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    width: "100%",
    paddingHorizontal: wp(6),
  },
  pinInputContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "70%",
    marginVertical: hp(4),
  },
  pinBox: {
    width: wp(12),
    height: wp(12),
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
  },
  pinText: {
    fontSize: normalize(20),
    fontWeight: "700",
    color: "#0F172A",
  },
  continueButtonPin: {
    backgroundColor: "#0F172A",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp(1.8),
  },
});
