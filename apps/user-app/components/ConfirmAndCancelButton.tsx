import { ActivityIndicator, ActivityIndicatorComponent, StyleSheet, TouchableOpacity } from "react-native";
import { View } from "react-native";
import { AppText } from "./StyledText";
import { useDebouncedRouter } from "@/hooks";
import { Loader } from "./Loader";

interface Props {
  onSaveCallback: () => void;
  onCancelCallback?: () => void;
  saveText?: string;
  saveDisabled?: boolean;
  loading?: boolean;
}

export function ConfirmAndCancelButton({ onSaveCallback, onCancelCallback, saveText = "Save Changes", saveDisabled, loading }: Props) {
  const router = useDebouncedRouter();
  return (
    <View style={styles.container}>
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => {
            onCancelCallback?.();
            router.back();
          }}
        >
          <AppText style={[styles.cancelButtonText]}>Cancel</AppText>
        </TouchableOpacity>

        <TouchableOpacity
          disabled={saveDisabled || loading}
          onPress={() => onSaveCallback()}
          style={[styles.button, styles.saveButton, saveDisabled && { opacity: 0.6 }]}
        >
          <AppText style={[styles.saveButtonText]}>{loading ? "Saving" : saveText}</AppText>
          {loading && <ActivityIndicator color="white" size="small" />}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },

  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    height: 42,
  },
  cancelButton: {
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#001C34",
  },

  cancelButtonText: {
    color: "#001C34",
    fontWeight: "600",
  },

  saveButton: {
    backgroundColor: "#001C34",
  },

  saveButtonText: {
    color: "white",
    fontWeight: "600",
  },
});
