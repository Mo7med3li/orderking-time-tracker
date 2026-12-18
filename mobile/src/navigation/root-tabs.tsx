import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { ClockScreen } from "../screens/clock-screen";
import { ShiftsScreen } from "../screens/shifts-screen";
import { HistoryScreen } from "../screens/history-screen";
import { ProfileScreen } from "../screens/profile-screen";

export type RootTabParamList = {
  Clock: undefined;
  Shifts: undefined;
  History: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

export function RootTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: true }}>
      <Tab.Screen name="Clock" component={ClockScreen} />
      <Tab.Screen name="Shifts" component={ShiftsScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
