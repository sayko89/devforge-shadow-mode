import React from "react";
import { Tabs } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../src/utils/theme";

export default function TabLayout() {
  const colors = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          height: 60 + insets.bottom,
          paddingBottom: 8 + insets.bottom,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelStyle: {
          fontFamily: "SpaceMono",
          fontSize: 10,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "TERMINAL",
          tabBarIcon: ({ color }) => <Feather name="terminal" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "DASHBOARD",
          tabBarIcon: ({ color }) => <Feather name="grid" size={20} color={color} />,
        }}
      />
      {/* No tab button: opened from the projects widget on the dashboard. */}
      <Tabs.Screen name="projects" options={{ href: null }} />
      <Tabs.Screen
        name="tasks"
        options={{
          title: "TASKS",
          tabBarIcon: ({ color }) => <Feather name="list" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="bugs"
        options={{
          title: "BUGS",
          tabBarIcon: ({ color }) => <Feather name="alert-circle" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="sysstate"
        options={{
          title: "SYSTEM",
          tabBarIcon: ({ color }) => <Feather name="cpu" size={20} color={color} />,
        }}
      />
    </Tabs>
  );
}
