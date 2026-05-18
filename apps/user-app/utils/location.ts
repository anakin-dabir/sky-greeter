import * as Location from "expo-location";
import { Platform, Linking } from "react-native";
import { updateSystemStatus } from "@/store/slices/geo.slice";

export const syncLocationStatus = async (dispatch: any) => {
  const isGPSEnabled = await Location.hasServicesEnabledAsync();
  const { status: permission } = await Location.getForegroundPermissionsAsync();

  dispatch(updateSystemStatus({ isGPSEnabled, permission }));

  return { isGPSEnabled, permission };
};

export const handleLocationFix = async (dispatch: any, currentPermission: string) => {
  try {
    if (currentPermission === "granted") {
      if (Platform.OS === "android") {
        await Location.enableNetworkProviderAsync();
      } else {
        Linking.openURL("App-Prefs:Privacy&path=LOCATION");
      }
    } else {
      await Location.requestForegroundPermissionsAsync();
    }

    await syncLocationStatus(dispatch);
  } catch (err) {
    console.log("Location Fix Error:", err);
  }
};
