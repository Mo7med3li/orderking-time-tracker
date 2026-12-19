import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { ClockScreen } from "../screens/clock-screen";
import { HistoryScreen } from "../screens/history-screen";
import { ProfileScreen } from "../screens/profile-screen";
import { ShiftsScreen } from "../screens/shifts-screen";
import { colors, type } from "../theme/tokens";

export type RootTabParamList = {
  Clock: undefined;
  Shifts: undefined;
  History: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

const icons: Record<
  keyof RootTabParamList,
  keyof typeof Ionicons.glyphMap
> = {
  Clock: "time-outline",
  Shifts: "calendar-outline",
  History: "list-outline",
  Profile: "person-outline",
};

export function RootTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerTitleStyle: {
          fontFamily: type.bodyBold,
          fontSize: 17,
          color: colors.ink,
        },
        headerStyle: {
          backgroundColor: colors.surfaceRaised,
          borderBottomColor: colors.line,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.inkFaint,
        tabBarLabelStyle: {
          fontFamily: type.bodyMedium,
          fontSize: 12,
        },
        tabBarStyle: {
          backgroundColor: colors.surfaceRaised,
          borderTopColor: colors.line,
        },
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={icons[route.name]} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Clock" component={ClockScreen} />
      <Tab.Screen name="Shifts" component={ShiftsScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
