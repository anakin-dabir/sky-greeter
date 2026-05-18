import React, { ReactElement, ReactNode } from "react";
import { View, Image, StyleSheet, TouchableOpacity } from "react-native";
import { AppText } from "../StyledText";
import { useBackHandler, useDebouncedRouter } from "@/hooks";

type OuterScreensHeader = {
  title?: string;
  description?: string;
  bottomContent?: ReactElement;
  backCallback?: () => void;
  startComponent?: ReactElement;
  rightComponent?: ReactElement;
};

export function OuterScreensHeader({ startComponent, title, description, bottomContent, backCallback, rightComponent }: OuterScreensHeader) {
  const debouncedRouter = useDebouncedRouter();
  useBackHandler({
    callback: backCallback,
    type: backCallback ? undefined : "back",
  });

  return (
    <View style={[styles.headerContainer, { paddingBottom: bottomContent ? 20 : 30 }]}>
      <View style={styles.absoluteCenter}>
        <Image source={require("@/assets/images/plane-bg.png")} style={styles.bgImage} resizeMode="contain" />
      </View>
      <View style={styles.headerRoot}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => debouncedRouter.back()} style={styles.backBtn}>
            <Image source={require("@/assets/icons/chevron-left.png")} style={styles.backIcon} resizeMode="contain" />
          </TouchableOpacity>

          {startComponent && startComponent}

          <View style={styles.titleContainer}>
            <AppText style={[styles.title]}>{title}</AppText>
            {description && <AppText style={styles.Subtitle}>{description}</AppText>}
          </View>
        </View>

        {rightComponent && rightComponent}
      </View>

      {bottomContent && bottomContent}
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    position: "relative",
    backgroundColor: "#001a24f1",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    overflow: "hidden",
    paddingTop: 20,
    gap: 20,
    paddingHorizontal: 16,
  },
  absoluteCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  bgImage: {
    width: "100%",
    height: "100%",
  },
  headerRoot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  titleContainer: {
    gap: 0.5,
    flex: 1,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  backIcon: { width: 15, height: 15, tintColor: "#fff" },
  title: { color: "white", fontSize: 17, fontWeight: "600" },
  Subtitle: { color: "#B0B8BB", fontSize: 13 },
});
