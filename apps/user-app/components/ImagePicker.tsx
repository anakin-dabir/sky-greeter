import React from "react";
import { View, Image, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Controller } from "@ui/rhf";
import * as ImagePicker from "expo-image-picker";
import { AppText } from "@/components/StyledText";
import { getImageUrl } from "@/utils";

interface Props {
  control: any;
  name: string;
  initials: string;
}

export function ProfileImagePicker({ control, name, initials }: Props) {
  const handlePickImage = async (onChange: (value: any) => void) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "We need access to your photos to update your profile.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      onChange(result.assets[0]);
    }
  };

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => {
        const imageSource = value?.uri ? { uri: value.uri } : typeof value === "string" && value ? { uri: getImageUrl(value) } : null;

        return (
          <View style={styles.profileSection}>
            <AppText style={styles.profileTitle}>Profile Picture</AppText>
            <View style={styles.profilePicContainer}>
              <View style={styles.profileCircle}>
                {imageSource ? <Image source={imageSource} style={styles.profileImage} /> : <AppText style={styles.initialsText}>{initials}</AppText>}

                <TouchableOpacity onPress={() => handlePickImage(onChange)} style={styles.uploadIconContainer} activeOpacity={0.8}>
                  <Image source={require("@/assets/icons/upload.png")} style={styles.uploadIcon} resizeMode="contain" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  profileSection: {
    alignItems: "center",
    gap: 10,
  },
  profileTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    alignSelf: "center",
  },
  profilePicContainer: {
    alignItems: "center",
  },
  profileCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  initialsText: {
    fontSize: 32,
    fontWeight: "700",
    color: "#64748B",
  },
  uploadIconContainer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#001C34",
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "white",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  uploadIcon: {
    width: 14,
    height: 14,
    tintColor: "white",
  },
});
