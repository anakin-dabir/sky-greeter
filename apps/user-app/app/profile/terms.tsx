import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { MaterialIcons, Entypo } from "@expo/vector-icons";
import { AppText, AppTextInput } from "@/components";

export default function ContactSupport() {
  const router = useRouter();
  return (
    <View style={styles.root}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        {/* ---------- TERMS CONTENT ---------- */}
        <View style={styles.contentContainer}>
          <AppText style={styles.heading}>Terms and Conditions</AppText>

          <AppText style={styles.label}>
            Effective Date: <AppText style={styles.placeholder}>2025-09-01</AppText>
          </AppText>
          <AppText style={styles.label}>
            Last Updated: <AppText style={styles.placeholder}>2025-09-01</AppText>
          </AppText>

          <AppText style={styles.paragraph}>
            Welcome to <AppText style={styles.bold}>Worldwide Greeter</AppText> (“Company”, “we”, “our”, or “us”). By accessing or using our services, website, or
            mobile application (“Services”), you agree to comply with and be bound by these Terms and Conditions (“Terms”). Please read them carefully before
            using our Services.
          </AppText>

          {/* Section 1 */}
          <AppText style={styles.sectionTitle}>1. Acceptance of Terms</AppText>
          <AppText style={styles.paragraph}>
            By using our Services, you agree to these Terms and all applicable laws and regulations. If you do not agree, you must not use our Services.
          </AppText>

          {/* Section 2 */}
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

          {/* Section 3 */}
          <AppText style={styles.sectionTitle}>3. User Responsibilities</AppText>
          <AppText style={styles.paragraph}>When using our Services, you agree to:</AppText>

          <View style={{ marginLeft: 10 }}>
            <AppText style={styles.bullet}>• Provide accurate and up-to-date personal information.</AppText>
            <AppText style={styles.bullet}>• Arrive at the designated meeting points on time.</AppText>
            <AppText style={styles.bullet}>• Comply with airport security and airline regulations.</AppText>
            <AppText style={styles.bullet}>• Respect our staff and third-party service providers.</AppText>
          </View>

          {/* Section 4 */}
          <AppText style={styles.sectionTitle}>4. Bookings & Payments</AppText>
          <View style={{ marginLeft: 10 }}>
            <AppText style={styles.bullet}>• All bookings must be confirmed through our platform or authorized partners.</AppText>
            <AppText style={styles.bullet}>• Full payment is required at the time of booking unless otherwise stated.</AppText>
            <AppText style={styles.bullet}>• Payments are accepted via [insert payment methods].</AppText>
            <AppText style={styles.bullet}>• Prices are subject to change without prior notice.</AppText>
          </View>

          {/* Section 5 */}
          <AppText style={styles.sectionTitle}>5. Cancellations & Refunds</AppText>
          <View style={{ marginLeft: 10 }}>
            <AppText style={styles.bullet}>• Cancellations made 24 hours or more before the scheduled service may qualify for a refund.</AppText>
            <AppText style={styles.bullet}>• Cancellations within 24 hours of service are non-refundable.</AppText>
            <AppText style={styles.bullet}>• Refunds will be processed within 7–10 business days.</AppText>
          </View>

          {/* Section 6 */}
          <AppText style={styles.sectionTitle}>6. Liability & Disclaimer</AppText>
          <View style={{ marginLeft: 10 }}>
            <AppText style={styles.bullet}>• Worldwide Greeter acts as a service facilitator and may work with third-party providers.</AppText>
            <AppText style={styles.bullet}>• We are not liable for flight delays, cancellations, lost luggage, or other airline/airport issues.</AppText>
            <AppText style={styles.bullet}>• Our liability is limited to the value of the service purchased.</AppText>
          </View>

          {/* Section 7 */}
          <AppText style={styles.sectionTitle}>7. Privacy & Data Protection</AppText>
          <AppText style={styles.paragraph}>
            Your personal information will be collected and used in accordance with our Privacy Policy. By using our Services, you consent to such collection
            and use.
          </AppText>

          {/* Section 8 */}
          <AppText style={styles.sectionTitle}>8. Prohibited Uses</AppText>
          <AppText style={styles.paragraph}>You agree not to:</AppText>

          <View style={{ marginLeft: 10 }}>
            <AppText style={styles.bullet}>• Use our Services for unlawful purposes.</AppText>
            <AppText style={styles.bullet}>• Disrupt or attempt to interfere with the operation of our Services.</AppText>
            <AppText style={styles.bullet}>• Misrepresent your identity or booking details.</AppText>
          </View>

          {/* Section 9 */}
          <AppText style={styles.sectionTitle}>9. Termination of Services</AppText>
          <AppText style={styles.paragraph}>We reserve the right to cancel or refuse service at our discretion, including cases of:</AppText>

          <View style={{ marginLeft: 10 }}>
            <AppText style={styles.bullet}>• Abusive behavior</AppText>
            <AppText style={styles.bullet}>• Violation of these Terms</AppText>
            <AppText style={styles.bullet}>• Safety or security concerns</AppText>
          </View>

          {/* Section 10 */}
          <AppText style={styles.sectionTitle}>10. Intellectual Property</AppText>
          <AppText style={styles.paragraph}>
            All content, logos, and materials related to Worldwide Greeter are protected by intellectual property laws. Unauthorized use is strictly prohibited.
          </AppText>

          {/* Section 11 */}
          <AppText style={styles.sectionTitle}>11. Governing Law</AppText>
          <AppText style={styles.paragraph}>These Terms are governed by the laws of the United States, without regard to conflict of law provisions.</AppText>

          {/* Section 12 */}
          <AppText style={styles.sectionTitle}>12. Changes to Terms</AppText>
          <AppText style={styles.paragraph}>
            We may update these Terms at any time. Continued use of our Services after changes indicates acceptance of the updated Terms.
          </AppText>

          {/* Section 13 */}
          <AppText style={styles.sectionTitle}>13. Contact Information</AppText>
          <AppText style={styles.paragraph}>For questions regarding these Terms, please contact us</AppText>
          <View style={{ marginLeft: 10, marginTop: 5 }}>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 5 }}>
              <MaterialIcons name="email" size={16} color="#47B0F3" style={{ marginRight: 6 }} />
              <AppText style={styles.bullet}>Email: Info@worldwidegreeter.com</AppText>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 5 }}>
              <Entypo name="phone" size={16} color="#344256" style={{ marginRight: 6 }} />
              <AppText style={styles.bullet}>Phone: 800 705 5518</AppText>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Entypo name="location-pin" size={16} color="#D00707" style={{ marginRight: 6 }} />
              <AppText style={styles.bullet}>7887 E Belleview Ave. Suite 1100, Denver CO 80111</AppText>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8FAFC" },
  container: { flex: 1 },
  contentContainer: {
    padding: 16,
    width: "100%",
    alignSelf: "center",
    marginTop: 20,
  },
  heading: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    color: "#000",
  },
  label: {
    fontSize: 13,
    color: "#344256",
    marginBottom: 3,
    fontWeight: "600",
  },
  placeholder: { color: "#344256", fontWeight: "400" },
  paragraph: {
    fontSize: 13,
    color: "#344256",
    marginTop: 10,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#020A1F",
    marginTop: 18,
  },
  bold: { fontWeight: "700" },
  bullet: {
    fontSize: 13,
    color: "#344256",
    lineHeight: 20,
  },
});
