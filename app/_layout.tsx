import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ApplicationProvider } from "../src/context/ApplicationContext";
import { colors } from "../src/theme/theme";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ApplicationProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            // Keep the solid header so screen content never slides underneath it.
            headerTransparent: false,
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.text,
            headerTitleStyle: { fontWeight: "700" },
            contentStyle: { backgroundColor: colors.background },
          }}
        >
          <Stack.Screen name="index" options={{ title: "My Applications" }} />
          <Stack.Screen name="form" options={{ title: "Application" }} />
        </Stack>
      </ApplicationProvider>
    </SafeAreaProvider>
  );
}
