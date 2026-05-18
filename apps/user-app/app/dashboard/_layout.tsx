import { Tabs } from "expo-router";
import { View, Animated, Image } from "react-native";
import { useRef, useEffect } from "react";
import { AppText, AuthGuard, CallManager, ChatManager, DashboardHeader, NotificationManager, ScreenWrapper } from "@/components";
import { useAppSelector, useLocationTracker, useRole } from "@/hooks";
import { Redirect } from "expo-router";
import { usePushSync } from "@/services/notification";

export default function DashboardLayout() {
  const user = useAppSelector(state => state.auth.user);

  if (!user) {
    return <Redirect href="/auth/login" />;
  }

  const { isCustomer, isConcierge } = useRole();
  usePushSync();
  useLocationTracker();

  return (
    <ScreenWrapper backgroundColor="#001a24f1">
      <ChatManager />
      <NotificationManager />
      <CallManager />
      <View style={{ backgroundColor: "#F8FAFC", flex: 1, height: 56 }}>
        <AuthGuard>
          <Tabs
            screenOptions={({ route }) => {
              const screensWithHeader = ["bookings", "analytics"];
              const shouldShow = screensWithHeader.includes(route.name);

              return {
                headerShown: shouldShow,
                header: shouldShow ? () => <DashboardHeader showLocation /> : undefined,
                tabBarShowLabel: false,
                tabBarStyle: {
                  position: "relative",
                  bottom: 14,
                  left: 0,
                  right: 0,
                  marginLeft: 15,
                  width: "91.5%",
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: "#B0B8BB",
                  borderTopWidth: 0,
                  elevation: 0,
                  display: "flex",
                  justifyContent: "space-between",
                  flexDirection: "row",
                  alignItems: "center",
                  // overflow: "visible",
                  paddingHorizontal: 8,
                },
                tabBarItemStyle: {
                  height: "100%",
                  alignItems: "center",
                  justifyContent: "center",
                  paddingHorizontal: 0,
                  flexDirection: "row",
                },
                tabBarIconStyle: {
                  width: "100%",
                  padding: 0,
                  margin: 0,
                },
              };
            }}
          >
            <Tabs.Screen
              name="index"
              options={{
                tabBarIcon: ({ focused }) => <TabIcon label="Home" focused={focused} icon={require("../../assets/icons/home.png")} />,
                href: isCustomer ? undefined : null,
              }}
              redirect={!isCustomer}
            />

            <Tabs.Screen
              name="bookings"
              options={{
                tabBarIcon: ({ focused }) => (
                  <TabIcon label={isConcierge ? "Assignments" : "Bookings"} focused={focused} icon={require("../../assets/icons/calendar(dark).png")} />
                ),
              }}
            />

            <Tabs.Screen
              name="analytics"
              options={{
                tabBarIcon: ({ focused }) => <TabIcon label="Analytics" focused={focused} icon={require("../../assets/icons/analytics.png")} />,
              }}
            />

            <Tabs.Screen
              name="profile"
              options={{
                tabBarIcon: ({ focused }) => <TabIcon label="Profile" focused={focused} icon={require("../../assets/icons/profile.png")} />,
              }}
            />
          </Tabs>
        </AuthGuard>
      </View>
    </ScreenWrapper>
  );
}

type TabIconProps = {
  focused: boolean;
  label: string;
  icon: any;
};

function TabIcon({ focused, label, icon }: TabIconProps) {
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: focused ? 1 : 1,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [focused]);

  const translateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0],
  });
  const opacity = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: focused ? "#D9DDDE80" : "transparent",
        borderRadius: 50,
        paddingHorizontal: focused ? 6 : 6,
        paddingVertical: 8,
        gap: 2,
      }}
    >
      <Image
        source={icon}
        style={{
          width: 20,
          height: 20,
          resizeMode: "contain",
          tintColor: "#0F172A",
        }}
      />

      {focused && (
        <Animated.View
          style={{
            transform: [{ translateX }],
            opacity,
            maxWidth: 100,
          }}
        >
          <AppText
            numberOfLines={1}
            style={{
              color: "#0F172A",
              fontWeight: "600",
              fontSize: 13,
            }}
          >
            {label}
          </AppText>
        </Animated.View>
      )}
    </View>
  );
}
