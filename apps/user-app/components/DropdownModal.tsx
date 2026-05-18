import React from "react";
import { Modal, TouchableOpacity, StyleSheet, StyleProp, ViewStyle } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition } from "react-native-reanimated";
import { useDropdown } from "@/hooks/useDropdown";

interface Props {
  state: ReturnType<typeof useDropdown>;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function DropdownModal({ children, state, style }: Props) {
  return (
    <Modal transparent animationType="none" visible={state.isOpen} onRequestClose={state.close} statusBarTranslucent>
      <TouchableOpacity style={StyleSheet.absoluteFill} activeOpacity={1} onPress={state.close}>
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(-10)} style={styles.backdrop} />
      </TouchableOpacity>

      <Animated.View layout={LinearTransition.springify().mass(0.6)} style={[styles.container, state.animatedStyle, style]}>
        {children}
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  container: {
    position: "absolute",
    overflow: "hidden",
    borderRadius: 16,
  },
});
