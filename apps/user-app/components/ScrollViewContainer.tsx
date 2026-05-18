import React, { ReactElement, ReactNode } from "react";
import { ScrollView, ScrollViewProps, StyleSheet, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface Props extends ScrollViewProps {
  children: ReactNode;
  keyboardAware?: boolean;
  bottomContentPadding?: number;
  keyboardOffset?: number;
  outsideScrollViewContent?: ReactElement;
}

export function ScrollViewContainer({
  children,
  keyboardAware = false,
  bottomContentPadding = 0,
  keyboardOffset = 20,
  contentContainerStyle,
  outsideScrollViewContent,
  style,
  ...props
}: Props) {
  const insets = useSafeAreaInsets();
  const Component = keyboardAware ? KeyboardAwareScrollView : ScrollView;

  return (
    <View style={[styles.rootContainer]}>
      <View style={{ flex: 1, paddingBottom: bottomContentPadding }}>
        <Component
          {...props}
          disableScrollOnKeyboardHide
          keyboardShouldPersistTaps="handled"
          bottomOffset={keyboardOffset}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
        >
          {children}
        </Component>
      </View>
      {outsideScrollViewContent}
    </View>
  );
}

const styles = StyleSheet.create({
  rootContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
});
