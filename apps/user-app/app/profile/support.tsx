import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { AppText, AppTextInput } from "@/components";

export default function Settings() {
  const router = useRouter();

  const [query, setQuery] = useState("");

  const supportItems = [
    {
      id: 1,
      title: "Phone Support",
      text: "800 705 5518",
      sub: "Available 24/7",
      icon: "call-outline",
    },
    {
      id: 2,
      title: "Email Support",
      text: "Info@worldwidegreeter.com",
      sub: "Response within 4 hours",
      icon: "mail-outline",
    },
    {
      id: 3,
      title: "Live Chat",
      text: "7887 E Belleview Ave, Suite 1100, Denver CO 80111",
      sub: "New York, NY 10001",
      icon: "chatbubble-ellipses-outline",
    },
  ];
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);

  const faqs = [
    {
      id: 1,
      question: "What is included in the Worldwide Greeter service?",
      answer:
        "Our service includes personal meet and greet at your gate, assistance with baggage, fast-track security and immigration, flight information updates, and personalized support throughout your airport experience. Premium and VIP plans include additional services like lounge access and luxury transfers.",
    },
    {
      id: 2,
      question: "How early should I book the service?",
      answer:
        "We recommend booking at least 24 hours in advance to ensure team availability. However, we do accept last-minute requests depending on staff capacity.",
    },
    {
      id: 3,
      question: "Can I modify or cancel my booking?",
      answer: "Yes, bookings can be modified or canceled up to 12 hours before your service time. Some plans may have different cancellation policies.",
    },
    {
      id: 4,
      question: "Do you offer support for international travelers?",
      answer: "Absolutely. Our team assists with immigration, customs, language support, and international transit guidance.",
    },
  ];

  const filteredFAQs = faqs.filter(
    item => item.question.toLowerCase().includes(query.toLowerCase()) || item.answer.toLowerCase().includes(query.toLowerCase())
  );

  const filtered = supportItems.filter(
    item =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.text.toLowerCase().includes(query.toLowerCase()) ||
      item.sub.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <View style={styles.root}>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        {/* HELP CENTER CARD */}
        <View style={styles.helpCenterContainer}>
          <AppText style={styles.heading}>Help Center</AppText>
          <AppText style={styles.subHeading}>Find answers to common questions or get in touch with our support team</AppText>

          {/* SEARCH BAR  */}
          <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color="#94A3B8" />
            <AppTextInput placeholder="Search for help" placeholderTextColor="#94A3B8" style={styles.searchPlaceholder} value={query} onChangeText={setQuery} />
          </View>

          {/* FILTERED CARDS */}
          {filtered.map(item => (
            <View key={item.id} style={styles.supportCard}>
              <View style={styles.iconCircle}>
                <Ionicons name={item.icon as any} size={20} color="#47B0F3" />
              </View>
              <AppText style={styles.cardTitle}>{item.title}</AppText>
              <AppText style={styles.cardText}>{item.text}</AppText>
              <AppText style={styles.cardSubText}>{item.sub}</AppText>
            </View>
          ))}

          {/* IF NO MATCH */}
          {filtered.length === 0 && <AppText style={{ textAlign: "center", color: "#94A3B8", marginTop: 10 }}>No results found.</AppText>}
          {/* FAQ SECTION */}
          {filteredFAQs.length > 0 && (
            <View style={{ marginTop: 10 }}>
              {filteredFAQs.map(faq => (
                <View key={faq.id} style={styles.faqCard}>
                  <TouchableOpacity onPress={() => setOpenFAQ(openFAQ === faq.id ? null : faq.id)} style={styles.faqHeader}>
                    <AppText style={styles.faqQuestion}>{faq.question}</AppText>

                    <Ionicons name={openFAQ === faq.id ? "chevron-up" : "chevron-down"} size={18} color="#0F172A" />
                  </TouchableOpacity>

                  {openFAQ === faq.id && <AppText style={styles.faqAnswer}>{faq.answer}</AppText>}
                </View>
              ))}
            </View>
          )}

          {filtered.length === 0 && filteredFAQs.length === 0 && (
            <AppText style={{ textAlign: "center", color: "#94A3B8", marginTop: 10 }}>No results found.</AppText>
          )}
        </View>

        {/* TEXT ABOVE BUTTON */}
        <AppText style={styles.cantFindText}>Can't find what you're looking for?</AppText>

        {/* BUTTON */}
        <View style={styles.buttonWrapper}>
          <TouchableOpacity style={styles.contactButton} onPress={() => router.push("/profile/contactSupport")}>
            <AppText style={styles.contactButtonText}>Contact Support</AppText>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#F8FAFC" },
  container: { flex: 1 },

  /* HELP CENTER */
  helpCenterContainer: {
    width: "88%",
    alignSelf: "center",
    marginTop: 20,
    padding: 16,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFFFFF",
  },
  heading: { fontSize: 22, fontWeight: "700", color: "#0F172A", textAlign: "center" },
  subHeading: {
    fontSize: 13,
    color: "#475569",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 15,
  },

  /* SEARCH BAR */
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 15,
  },
  searchPlaceholder: {
    marginLeft: 8,
    fontSize: 14,
    color: "#0F172A",
    flex: 1,
  },

  /* SUPPORT CARDS */
  supportCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 18,
    borderRadius: 15,
    alignItems: "center",
    marginBottom: 15,
  },
  iconCircle: {
    width: 45,
    height: 45,
    borderRadius: 50,
    backgroundColor: "#EDF7FE",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  cardTitle: { fontSize: 18, fontWeight: "700", color: "#0F172A", marginBottom: 10 },
  cardText: { fontSize: 14, fontWeight: "500", color: "#1E293B", marginTop: 2 },
  cardSubText: { fontSize: 12, color: "#64748B", marginTop: 3 },

  /* TEXT ABOVE BUTTON */
  cantFindText: {
    textAlign: "center",
    marginTop: 10,
    fontSize: 14,
    color: "#475569",
  },

  /* BUTTON */
  buttonWrapper: { justifyContent: "center", alignItems: "center", marginTop: 10 },
  contactButton: {
    backgroundColor: "#001C34",
    paddingVertical: 15,
    paddingHorizontal: 28,
    borderRadius: 12,
  },
  contactButtonText: { color: "white", fontWeight: "600", fontSize: 14 },
  /* FAQ */
  faqCard: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    backgroundColor: "#FFFFFF",
  },
  faqHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    flex: 1,
    paddingRight: 15,
  },
  faqAnswer: {
    marginTop: 10,
    fontSize: 13,
    color: "#475569",
    lineHeight: 18,
  },
});
