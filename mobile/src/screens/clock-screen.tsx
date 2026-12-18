import { StyleSheet, Text, View } from "react-native";

export function ClockScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Clock</Text>
      <Text style={styles.subtitle}>Clock-in UI lands in the mobile MVP step.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
  },
  subtitle: {
    marginTop: 8,
    color: "#64748b",
    textAlign: "center",
  },
});
