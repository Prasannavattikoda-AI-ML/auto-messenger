import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { api } from "../../lib/api";

interface Campaign {
  id: string;
  name: string;
  channel: string;
  enabled: boolean;
  recipients: string[];
  schedule: { cronExpr: string } | null;
  _count: { logs: number };
}

export default function CampaignsScreen() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function load() {
    try {
      setCampaigns(await api.getCampaigns());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function toggle(id: string, enabled: boolean) {
    await api.toggleCampaign(id, !enabled);
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !enabled } : c))
    );
  }

  async function remove(id: string) {
    Alert.alert("Delete Campaign", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await api.deleteCampaign(id);
          setCampaigns((prev) => prev.filter((c) => c.id !== id));
        },
      },
    ]);
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} />
      }
    >
      <Text style={styles.title}>Campaigns</Text>

      {campaigns.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No campaigns yet</Text>
        </View>
      ) : (
        campaigns.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={styles.card}
            onPress={() => router.push(`/campaign/${c.id}`)}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.cardName}>{c.name}</Text>
              <View style={[styles.badge, c.enabled ? styles.badgeActive : styles.badgeInactive]}>
                <Text style={c.enabled ? styles.badgeActiveText : styles.badgeInactiveText}>
                  {c.enabled ? "Active" : "Paused"}
                </Text>
              </View>
            </View>
            <Text style={styles.cardMeta}>
              {c.channel} | {c.recipients.length} recipients | {c._count.logs} sent
            </Text>
            {c.schedule && (
              <Text style={styles.cardCron}>Cron: {c.schedule.cronExpr}</Text>
            )}
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.btn, c.enabled ? styles.btnPause : styles.btnResume]}
                onPress={() => toggle(c.id, c.enabled)}
              >
                <Text style={styles.btnText}>{c.enabled ? "Pause" : "Resume"}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btn, styles.btnDelete]} onPress={() => remove(c.id)}>
                <Text style={[styles.btnText, { color: "#DC2626" }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB", padding: 20 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20 },
  empty: { padding: 40, alignItems: "center" },
  emptyText: { color: "#9CA3AF" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  cardName: { fontSize: 16, fontWeight: "600" },
  cardMeta: { fontSize: 13, color: "#6B7280" },
  cardCron: { fontSize: 12, color: "#9CA3AF", marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  badgeActive: { backgroundColor: "#DCFCE7" },
  badgeInactive: { backgroundColor: "#F3F4F6" },
  badgeActiveText: { fontSize: 11, color: "#15803D", fontWeight: "600" },
  badgeInactiveText: { fontSize: 11, color: "#6B7280", fontWeight: "600" },
  actions: { flexDirection: "row", gap: 8, marginTop: 12 },
  btn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  btnPause: { backgroundColor: "#FEF9C3" },
  btnResume: { backgroundColor: "#DCFCE7" },
  btnDelete: { backgroundColor: "#FEE2E2" },
  btnText: { fontSize: 12, fontWeight: "600" },
});
