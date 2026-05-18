import { AuthGuard, ScreenWrapper } from "@/components";
import { SCREEN_OPTIONS } from "@/constants";
import { Stack } from "expo-router";

export default function Layout() {
  return (
    <ScreenWrapper backgroundColor="#001a24f1">
      <AuthGuard>
        <Stack
          screenOptions={{
            ...SCREEN_OPTIONS.DEFAULT,
          }}
        />
      </AuthGuard>
    </ScreenWrapper>
  );
}
