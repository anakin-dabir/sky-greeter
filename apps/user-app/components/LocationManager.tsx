import React from "react";
import { TouchableOpacity } from "react-native";
import { Image } from "expo-image";
import { AppText } from "./StyledText";
import { handleLocationFix } from "@/utils/location";
import { useAppDispatch, useAppSelector } from "@/hooks";
import { locationTagStyles as styles } from "@/styles";

interface Props {
  onTagClick?: () => void;
  locationText?: string;
}

export const LocationManager = ({ onTagClick, locationText }: Props) => {
  const dispatch = useAppDispatch();
  const { currentLocation, status } = useAppSelector(state => state.geo);

  const isError = status.permission !== "granted" || !status.isGPSEnabled;

  return (
    <TouchableOpacity
      disabled={!isError && !onTagClick}
      onPress={() => (isError ? handleLocationFix(dispatch, status.permission) : onTagClick())}
      style={[styles.locationTag, isError ? styles.locationErrorTag : styles.locationSuccessTag]}
    >
      <Image source={require("@/assets/icons/location.png")} style={styles.locationIcon} />
      <AppText style={styles.locationText} numberOfLines={1}>
        {isError
          ? status.permission === "granted"
            ? "GPS is disabled. Tap to enable."
            : "Location access required. Tap to allow."
          : locationText
          ? locationText
          : status.isLocating
          ? "Locating..."
          : currentLocation.address || "Locating..."}
      </AppText>
    </TouchableOpacity>
  );
};
