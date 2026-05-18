import React, { useEffect } from "react";
import { StyleSheet, TouchableOpacity } from "react-native";
import { GoogleSignin, statusCodes } from "@react-native-google-signin/google-signin";
import { FontAwesome } from "@expo/vector-icons";
import { GOOGLE_OAUTH_CLIENT_ID } from "@config/config/main.config";
import { useGoogleLoginMutation } from "@/api";
import { callApi } from "@/utils";
import { AppText } from "../StyledText";
import { toast } from "../Toast";

export function ExternalAuthButtons({ disabled = false, callback, register = false }) {
  const [googleLogin, { isLoading }] = useGoogleLoginMutation();

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: GOOGLE_OAUTH_CLIENT_ID,
    });
  }, []);

  const signIn = async () => {
    try {
      await GoogleSignin.hasPlayServices();
      await GoogleSignin.signOut();
      const response = await GoogleSignin.signIn();
      const accessToken = response.data.idToken;
      await callApi(googleLogin, { accessToken }, { serverError: true, serverSuccess: true }, () => {
        callback?.();
      });
    } catch (error) {
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        toast.error("Play services not available or outdated");
      } else {
        toast.error(JSON.stringify(error));
        console.log(error);
      }
    }
  };

  return (
    <>
      <TouchableOpacity disabled={disabled || isLoading} onPress={signIn} style={styles.socialBtn}>
        <FontAwesome name="google" size={18} color="#000" />
        <AppText style={styles.socialText}>{isLoading ? "Logging in..." : register ? "Create Account with Google" : "Login with Google"}</AppText>
      </TouchableOpacity>

      {/* <TouchableOpacity style={styles.socialBtn}>
        <FontAwesome name="apple" size={20} color="#000" />
        <Text style={styles.socialText}>Login with Apple</Text>
      </TouchableOpacity> */}
    </>
  );
}

const styles = StyleSheet.create({
  socialBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingVertical: 14,
    marginBottom: 12,
    backgroundColor: "#F1F5F9",
  },
  socialText: {
    marginLeft: 8,
    fontSize: 15,
    color: "#0F172A",
  },
});
