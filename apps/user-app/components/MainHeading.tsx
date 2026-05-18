import { StyleSheet, View } from "react-native";
import { AppText } from "./StyledText";

interface Props {
  heading: string;
  description?: string;
}

export function MainHeading({ heading, description }: Props) {
  return (
    <View style={styles.bookingSection}>
      <AppText style={styles.bookingTitle}>{heading}</AppText>
      {description && <AppText style={styles.bookingSubtitle}>{description}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  bookingSection: {
    gap: 1,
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
});
