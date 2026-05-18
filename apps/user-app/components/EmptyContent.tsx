import { StyleSheet, TouchableOpacity, View } from "react-native";
import { AppText } from "./StyledText";
import { ShowChildren } from "@ui/components/ShowChildren";

interface Props {
  heading: string;
  description?: string;
  buttonText?: string;
  buttonCallback?: () => void;
}

export function EmptyContent({ heading, description, buttonText, buttonCallback }: Props) {
  return (
    <View style={styles.noBookingContainer}>
      <View style={styles.noBookingTitleContainer}>
        <AppText style={styles.noBookingTitle}>{heading}</AppText>
        <ShowChildren ef={description}>
          <AppText style={styles.noBookingSubtitle}>{description}</AppText>
        </ShowChildren>
      </View>
      <ShowChildren ef={buttonText}>
        <TouchableOpacity style={styles.bookServiceButton} onPress={buttonCallback}>
          <AppText style={styles.bookServiceText}>{buttonText}</AppText>
        </TouchableOpacity>
      </ShowChildren>
    </View>
  );
}

const styles = StyleSheet.create({
  noBookingContainer: {
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginVertical: "auto",
  },
  noBookingTitleContainer: {
    alignItems: "center",
  },
  noBookingTitle: { fontSize: 18, fontWeight: "700", color: "#0F172A" },
  noBookingSubtitle: { fontSize: 14, color: "#64748B", textAlign: "center" },

  bookServiceButton: { backgroundColor: "#001A24", paddingVertical: 10, paddingHorizontal: 30, borderRadius: 10 },
  bookServiceText: { color: "white", fontWeight: "600" },
});
