import { View, Text, StyleSheet } from "react-native";

export default function SettingsScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Channel Configuration</Text>
        <Text style={styles.info}>
          Use the web dashboard to configure your Instagram and Email channels.
          The mobile app syncs with the same backend.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>API Server</Text>
        <Text style={styles.info}>
          Connected to: {process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000"}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB", padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardTitle: { fontSize: 16, fontWeight: "600", marginBottom: 6 },
  info: { fontSize: 14, color: "#6B7280", lineHeight: 20 },
});
