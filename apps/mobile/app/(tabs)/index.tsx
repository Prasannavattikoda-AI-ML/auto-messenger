import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { api } from "../../lib/api";

interface Stats {
  totalCampaigns: number;
  activeCampaigns: number;
  totalSent: number;
  totalFailed: number;
  successRate: number;
  activeJobs: number;
}

export default function DashboardScreen() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function loadStats() {
    try {
      const data = await api.getStats();
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { loadStats(); }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  const cards = [
    { label: "Campaigns", value: stats?.totalCampaigns ?? 0, color: "#3B82F6" },
    { label: "Active", value: stats?.activeCampaigns ?? 0, color: "#10B981" },
    { label: "Sent", value: stats?.totalSent ?? 0, color: "#6366F1" },
    { label: "Success Rate", value: `${stats?.successRate ?? 0}%`, color: "#059669" },
    { label: "Failed", value: stats?.totalFailed ?? 0, color: "#EF4444" },
    { label: "Active Jobs", value: stats?.activeJobs ?? 0, color: "#8B5CF6" },
  ];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadStats(); }} />
      }
    >
      <Text style={styles.title}>Dashboard</Text>
      <View style={styles.grid}>
        {cards.map((card) => (
          <View key={card.label} style={styles.card}>
            <View style={[styles.dot, { backgroundColor: card.color }]} />
            <Text style={styles.cardValue}>{card.value}</Text>
            <Text style={styles.cardLabel}>{card.label}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB", padding: 20 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    width: "47%",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  dot: { width: 8, height: 8, borderRadius: 4, marginBottom: 10 },
  cardValue: { fontSize: 22, fontWeight: "bold" },
  cardLabel: { fontSize: 13, color: "#6B7280", marginTop: 2 },
});
