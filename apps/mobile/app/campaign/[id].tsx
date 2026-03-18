import { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { api } from "../../lib/api";

export default function CampaignDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [campaign, setCampaign] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      api.getCampaign(id)
        .then(setCampaign)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  if (!campaign) {
    return (
      <View style={styles.center}>
        <Text>Campaign not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>{campaign.name}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Channel</Text>
        <Text style={styles.value}>{campaign.channel}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Message</Text>
        <Text style={styles.message}>{campaign.message}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Recipients ({campaign.recipients.length})</Text>
        {campaign.recipients.map((r: string, i: number) => (
          <Text key={i} style={styles.recipient}>{r}</Text>
        ))}
      </View>

      {campaign.schedule && (
        <View style={styles.card}>
          <Text style={styles.label}>Schedule</Text>
          <Text style={styles.value}>Cron: {campaign.schedule.cronExpr}</Text>
          <Text style={styles.meta}>
            Last run: {campaign.schedule.lastRunAt
              ? new Date(campaign.schedule.lastRunAt).toLocaleString()
              : "Never"}
          </Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.label}>Recent Logs</Text>
        {campaign.logs.length === 0 ? (
          <Text style={styles.meta}>No messages sent yet</Text>
        ) : (
          campaign.logs.slice(0, 20).map((log: any) => (
            <View key={log.id} style={styles.logRow}>
              <Text style={styles.logRecipient}>{log.recipient}</Text>
              <Text style={[
                styles.logStatus,
                { color: log.status === "sent" ? "#15803D" : "#DC2626" }
              ]}>
                {log.status}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB", padding: 20 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  label: { fontSize: 13, fontWeight: "600", color: "#6B7280", marginBottom: 6 },
  value: { fontSize: 15 },
  message: { fontSize: 14, lineHeight: 20, color: "#374151" },
  meta: { fontSize: 13, color: "#9CA3AF", marginTop: 4 },
  recipient: { fontSize: 14, color: "#374151", marginBottom: 2 },
  logRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  logRecipient: { fontSize: 13 },
  logStatus: { fontSize: 12, fontWeight: "600" },
});
