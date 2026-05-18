import { Stack } from "expo-router";
import { AuthGuard, ScreenWrapper } from "@/components";
import { OuterScreensHeader } from "@/components";
import { SCREEN_OPTIONS } from "@/constants/router";

const HEADER_CONFIG: Record<string, { title: string; description: string }> = {
  settings: {
    title: "Settings",
    description: "Adjust your account preferences and privacy settings.",
  },
  changePassword: {
    title: "Change Password",
    description: "Update your login credentials securely.",
  },
  contactSupport: {
    title: "Support",
    description: "Need help? Get in touch with our support team.",
  },
  profileDetails: {
    title: "Profile Details",
    description: "Manage your personal information and identity.",
  },
  terms: {
    title: "Terms of Service",
    description: "Please read our terms and conditions carefully.",
  },
  travelerPreferences: {
    title: "Traveler Preferences",
    description: "Set your favorite travel destination.",
  },
  support: {
    title: "Help Center",
    description: "Questions about your bookings, or payments",
  },
};

export default function ProfileLayout() {
  return (
    <ScreenWrapper backgroundColor="#001a24f1">
      <AuthGuard>
        <Stack
          screenOptions={({ route }) => {
            const config = HEADER_CONFIG[route.name] || {
              title: "Worldwide Greeter",
              description: "",
            };

            return {
              headerShown: true,
              ...SCREEN_OPTIONS.ANIMATION,
              header: () => <OuterScreensHeader title={config.title} description={config.description} />,
            };
          }}
        >
          <Stack.Screen name="settings" />
          <Stack.Screen name="profileDetails" />
          <Stack.Screen name="travelerPreferences" />
          <Stack.Screen name="changePassword" />
          <Stack.Screen name="contactSupport" />
          <Stack.Screen name="terms" />
          <Stack.Screen name="support" />
        </Stack>
      </AuthGuard>
    </ScreenWrapper>
  );
}
