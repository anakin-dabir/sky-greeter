import React, { useRef, useState } from "react";
import { View, StyleSheet, FlatList, Dimensions, Image, TouchableOpacity, Animated } from "react-native";
import { AppText } from "@/components";
import { useDebouncedRouter } from "@/hooks";

const { width, height } = Dimensions.get("window");

const slides = [
  {
    id: "1",
    title: "Seamless Airport Navigation",
    subtitle: "Get guided through check-ins, security, and boarding with ease.",
    image: require("../../assets/onboarding/1.webp"),
  },
  {
    id: "2",
    title: "Personalized Greeter Service",
    subtitle: "Book professional greeters to welcome, assist, and make your journey smooth.",
    image: require("../../assets/onboarding/2.webp"),
  },
  {
    id: "3",
    title: "Exclusive VIP Access",
    subtitle: "Skip long queues and enjoy faster airport processes with premium support.",
    image: require("../../assets/onboarding/3.webp"),
  },
  {
    id: "4",
    title: "Let’s Get Started",
    subtitle: "Sign up or log in to access your Worldwide Greeter experience.",
    image: require("../../assets/onboarding/4.webp"),
    isFinal: true,
  },
];

export default function OnboardingCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const router = useDebouncedRouter();

  const fadeAnim = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    }
  };

  const handleSkip = () => {
    flatListRef.current?.scrollToIndex({ index: slides.length - 1 });
  };

  const handleScroll = (event: any) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);

    if (index === slides.length - 1) {
      // Animate Login/Signup buttons
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    } else {
      fadeAnim.setValue(0);
    }
  };

  const renderItem = ({ item }: { item: (typeof slides)[0] }) => (
    <View style={[styles.slide, { width }]}>
      <Image source={item.image} style={styles.image} />

      {/* Worldwide Greeter icon on final screen */}
      {item.isFinal && <Image source={require("../../assets/images/skygreeter-icon.png")} style={styles.icon} />}

      {/* Title with conditional styling */}
      <AppText
        style={[
          styles.title,
          item.isFinal && styles.finalTitle, // apply final screen style
        ]}
      >
        {item.title}
      </AppText>

      {/* Subtitle with conditional styling */}
      <AppText
        style={[
          styles.subtitle,
          item.isFinal && styles.finalSubtitle, // apply final screen style
        ]}
      >
        {item.subtitle}
      </AppText>

      {/* Pagination dots — hidden on final screen */}
      {!item.isFinal && (
        <View style={styles.dotsContainer}>
          {slides.map((_, index) => (
            <View key={index} style={[styles.dot, index === currentIndex && styles.activeDot]} />
          ))}
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={slides}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={item => item.id}
        onScroll={handleScroll}
        ref={flatListRef}
      />

      {/* Footer */}
      <View style={styles.footer}>
        {currentIndex < slides.length - 1 ? (
          <>
            {currentIndex > 0 ? (
              <TouchableOpacity onPress={handleSkip}>
                <AppText style={styles.skip}>Skip</AppText>
              </TouchableOpacity>
            ) : (
              <View style={{ width: 50 }} />
            )}
            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
              <AppText style={styles.nextText}>Next</AppText>
            </TouchableOpacity>
          </>
        ) : (
          <Animated.View
            style={[
              styles.authButtons,
              {
                opacity: fadeAnim,
                transform: [
                  {
                    translateY: fadeAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [30, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <TouchableOpacity style={styles.loginButton} onPress={() => router.replace("/auth/login")}>
              <AppText style={styles.loginText}>Login</AppText>
            </TouchableOpacity>

            <TouchableOpacity style={styles.signupButton} onPress={() => router.replace("/auth/register")}>
              <AppText style={styles.signupText}>Sign Up</AppText>
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  slide: {
    alignItems: "center",
    justifyContent: "flex-start",
    paddingTop: height * 0.1,
    paddingHorizontal: 24,
  },
  image: {
    width: width * 0.9,
    height: height * 0.55,
    marginBottom: 30,
    resizeMode: "cover",
    backgroundColor: "#E5E7EB",
    borderRadius: 32,
  },
  icon: {
    width: 40,
    height: 40,
    resizeMode: "contain",
    marginBottom: 16,
  },
  title: {
    fontSize: 25,
    fontWeight: "700",
    color: "#001A24",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#4B5563",
    textAlign: "center",
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  // 🔹 Styles for final slide
  finalTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 0,
    marginBottom: 6,
  },
  finalSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 24,
  },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 24,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4,
    backgroundColor: "#D1D5DB",
    marginHorizontal: 2,
  },
  activeDot: {
    width: 40,
    borderRadius: 5,
    backgroundColor: "#001A24",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  skip: {
    fontSize: 14,
    color: "#6B7280",
  },
  nextButton: {
    backgroundColor: "#001A24",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
  },
  nextText: {
    color: "#fff",
    fontWeight: "600",
  },
  authButtons: {
    flex: 1,
    alignItems: "center",
    marginTop: 16,
  },
  loginButton: {
    width: "100%",
    backgroundColor: "#001A24",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 12,
  },
  loginText: { color: "#fff", fontWeight: "600" },
  signupButton: {
    width: "100%",
    backgroundColor: "#E5E7EB",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  signupText: { color: "#001A24", fontWeight: "600" },
});
