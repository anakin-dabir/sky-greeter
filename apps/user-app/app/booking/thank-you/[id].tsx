import { View, StyleSheet } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { AppText } from "@/components/StyledText";
import { useBackHandler, useDebouncedRouter } from "@/hooks";
import { useLazyGetBookingStatusQuery } from "@/api";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { TouchableOpacity } from "react-native";

export default function ThankYouScreen() {
  useBackHandler({ route: "/dashboard", type: "replace" });
  const { id } = useLocalSearchParams();
  const router = useDebouncedRouter();

  const [getBookingStatus] = useLazyGetBookingStatusQuery();
  const [loading, loadingSet] = useState(true);
  const [status, statusSet] = useState("");
  const [valid, validSet] = useState(false);
  const [confirmedStatus, confirmedStatusSet] = useState("");

  useEffect(() => {
    if (!id || id.length < 24) return;

    let interval;
    let timeout;
    const PENDING_STATUS = "PENDING";

    const fetchStatus = async () => {
      try {
        const res = await getBookingStatus({ id }).unwrap();
        validSet(true);
        // @ts-ignore
        const currentStatus = res?.status as string;
        statusSet(currentStatus);
        
        // @ts-ignore
        if (currentStatus !== PENDING_STATUS) {
          confirmedStatusSet(currentStatus);
          clearInterval(interval);
        }

        // @ts-ignore
        return res.status;
      } catch (err) {
        validSet(false);
        clearInterval(interval);
      } finally {
        loadingSet(false);
      }
    };

    const init = async () => {
      const first = await fetchStatus();
      if (first !== PENDING_STATUS) return;
      interval = setInterval(fetchStatus, 3000);
      timeout = setTimeout(() => clearInterval(interval), 45000);
    };

    init();

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [id]);

  const statusConfig = {
    COMPLETED: {
      icon: "checkmark-circle" as const,
      color: "#22C55E",
      title: "Payment Successful! 🎉",
      message: "Your booking is confirmed.",
    },
    APPROVED: {
      icon: "checkmark-circle" as const,
      color: "#22C55E",
      title: "Payment Successful! 🎉",
      message: "Your booking is confirmed.",
    },
    PENDING: {
      icon: "time" as const,
      color: "#F59E0B",
      title: "Payment Processing...",
      message: "We are verifying your transaction.",
    },
    default: {
      icon: "close-circle" as const,
      color: "#EF4444",
      title: "Payment Failed",
      message: "Something went wrong with the transaction.",
    },
  };

  // Use confirmed status if available, otherwise use current status
  const displayStatus = confirmedStatus || status;
  const currentStatus = valid ? (loading ? statusConfig.PENDING : statusConfig[displayStatus] || statusConfig.default) : statusConfig.default;

  return (
    <View style={styles.container}>
      <View style={[styles.iconCircle, { backgroundColor: `${currentStatus.color}15` }]}>
        <Ionicons name={currentStatus.icon} size={100} color={currentStatus.color} />
      </View>

      <AppText style={[styles.title, { color: currentStatus.color }]}>{currentStatus.title}</AppText>

      <AppText style={styles.subtitle}>{currentStatus.message}</AppText>

      <View style={styles.divider} />

      <AppText style={styles.label}>Booking ID</AppText>
      <AppText style={styles.idText}>#{id}</AppText>

      <AppText style={styles.info}>
        {displayStatus === "COMPLETED" || displayStatus === "APPROVED" ? "You will receive a confirmation email shortly." : "Please check your transaction history for updates."}
      </AppText>

      <TouchableOpacity style={styles.button} onPress={() => router.replace("/dashboard")}>
        <AppText style={styles.buttonText}>Go to Dashboard</AppText>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
    backgroundColor: "#FFFFFF",
  },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 40,
  },
  divider: {
    width: "100%",
    height: 1,
    backgroundColor: "#E2E8F0",
    marginBottom: 30,
  },
  label: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "#94A3B8",
    marginBottom: 4,
  },
  idText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0F172A",
    marginBottom: 20,
  },
  info: {
    textAlign: "center",
    color: "#64748B",
    lineHeight: 22,
    marginBottom: 40,
  },
  button: {
    backgroundColor: "#0F172A",
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
});
