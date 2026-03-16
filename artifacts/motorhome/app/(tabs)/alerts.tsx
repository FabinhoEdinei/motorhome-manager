import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { Alert, AlertSeverity, CircuitTest, useMotorHome } from "@/context/MotorHomeContext";

const c = Colors.light;

const SEVERITY_COLORS: Record<AlertSeverity, string> = {
  info: c.accentBlue,
  warning: c.warning,
  critical: c.danger,
};

const SEVERITY_BG: Record<AlertSeverity, string> = {
  info: `${c.accentBlue}20`,
  warning: `${c.warning}20`,
  critical: `${c.danger}20`,
};

const STATUS_COLORS: Record<CircuitTest["status"], string> = {
  ok: c.success,
  warning: c.warning,
  fault: c.danger,
  untested: c.textMuted,
};

const STATUS_ICONS: Record<CircuitTest["status"], string> = {
  ok: "check-circle",
  warning: "alert-triangle",
  fault: "x-circle",
  untested: "circle",
};

function AlertItem({ alert, onPress }: { alert: Alert; onPress: () => void }) {
  const timeAgo = () => {
    const mins = Math.round((Date.now() - alert.timestamp) / 60000);
    if (mins < 1) return "agora";
    if (mins < 60) return `${mins}m`;
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return `${hrs}h`;
    return `${Math.round(hrs / 24)}d`;
  };

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.alertCard,
        !alert.isRead && { borderColor: SEVERITY_COLORS[alert.severity] + "40" },
      ]}
    >
      <View
        style={[
          styles.alertIcon,
          { backgroundColor: SEVERITY_BG[alert.severity] },
        ]}
      >
        <Feather
          name={
            alert.severity === "critical"
              ? "alert-circle"
              : alert.severity === "warning"
              ? "alert-triangle"
              : "info"
          }
          size={16}
          color={SEVERITY_COLORS[alert.severity]}
        />
      </View>
      <View style={styles.alertContent}>
        <View style={styles.alertHeader}>
          <Text style={styles.alertTitle} numberOfLines={1}>
            {alert.title}
          </Text>
          <Text style={styles.alertTime}>{timeAgo()}</Text>
        </View>
        <Text style={styles.alertMessage} numberOfLines={2}>
          {alert.message}
        </Text>
      </View>
      {!alert.isRead && <View style={[styles.unreadDot, { backgroundColor: SEVERITY_COLORS[alert.severity] }]} />}
    </Pressable>
  );
}

function CircuitTestItem({ test, onRun, onToggleAuto }: {
  test: CircuitTest;
  onRun: (id: string) => void;
  onToggleAuto: (id: string) => void;
}) {
  const [testing, setTesting] = useState(false);

  const handleTest = () => {
    setTesting(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onRun(test.id);
    setTimeout(() => setTesting(false), 1500);
  };

  const lastTestedText = test.lastTested
    ? new Date(test.lastTested).toLocaleString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
      })
    : "Nunca testado";

  return (
    <View style={styles.circuitCard}>
      <View style={styles.circuitHeader}>
        <View style={[styles.circuitStatusDot, { backgroundColor: STATUS_COLORS[test.status] }]} />
        <View style={styles.circuitInfo}>
          <Text style={styles.circuitName}>{test.name}</Text>
          <Text style={styles.circuitDesc} numberOfLines={1}>{test.description}</Text>
          <Text style={styles.circuitTime}>{lastTestedText}</Text>
        </View>
        <View style={styles.circuitActions}>
          <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[test.status] + "20" }]}>
            <Feather name={STATUS_ICONS[test.status] as any} size={12} color={STATUS_COLORS[test.status]} />
            <Text style={[styles.statusText, { color: STATUS_COLORS[test.status] }]}>
              {test.status === "ok" ? "OK" : test.status === "warning" ? "Atenção" : test.status === "fault" ? "Falha" : "Não testado"}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.circuitFooter}>
        <Pressable
          onPress={() => {
            Haptics.selectionAsync();
            onToggleAuto(test.id);
          }}
          style={styles.autoToggle}
        >
          <View style={[styles.miniToggle, test.autoTest && styles.miniToggleOn]} />
          <Text style={styles.autoLabel}>
            Auto ({test.intervalHours}h)
          </Text>
        </Pressable>
        <Pressable
          onPress={handleTest}
          disabled={testing}
          style={[styles.testBtn, testing && styles.testBtnLoading]}
        >
          <Feather name={testing ? "loader" : "play"} size={12} color={testing ? c.textMuted : c.tint} />
          <Text style={[styles.testBtnText, testing && { color: c.textMuted }]}>
            {testing ? "Testando..." : "Testar"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function AlertsScreen() {
  const { alerts, circuitTests, markAlertRead, clearAllAlerts, runCircuitTest, toggleAutoTest } =
    useMotorHome();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<"alerts" | "circuits">("alerts");

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const unread = alerts.filter((a) => !a.isRead).length;

  return (
    <View style={[styles.container]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 34 + 84 : 120 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Monitoramento</Text>
          {tab === "alerts" && unread > 0 && (
            <Pressable onPress={clearAllAlerts}>
              <Text style={styles.clearBtn}>Limpar</Text>
            </Pressable>
          )}
        </View>

        {/* Tab switcher */}
        <View style={styles.tabRow}>
          <Pressable
            onPress={() => setTab("alerts")}
            style={[styles.tabBtn, tab === "alerts" && styles.tabBtnActive]}
          >
            <Feather name="bell" size={14} color={tab === "alerts" ? c.background : c.textSecondary} />
            <Text style={[styles.tabText, tab === "alerts" && styles.tabTextActive]}>
              Alertas {unread > 0 && `(${unread})`}
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab("circuits")}
            style={[styles.tabBtn, tab === "circuits" && styles.tabBtnActive]}
          >
            <Feather name="cpu" size={14} color={tab === "circuits" ? c.background : c.textSecondary} />
            <Text style={[styles.tabText, tab === "circuits" && styles.tabTextActive]}>
              Circuitos
            </Text>
          </Pressable>
        </View>

        {tab === "alerts" && (
          <>
            {alerts.length === 0 ? (
              <View style={styles.empty}>
                <Feather name="check-circle" size={44} color={c.success} />
                <Text style={styles.emptyTitle}>Tudo certo!</Text>
                <Text style={styles.emptyText}>Nenhum alerta ativo no momento</Text>
              </View>
            ) : (
              alerts.map((alert) => (
                <AlertItem
                  key={alert.id}
                  alert={alert}
                  onPress={() => markAlertRead(alert.id)}
                />
              ))
            )}
          </>
        )}

        {tab === "circuits" && (
          <>
            <View style={styles.circuitSummary}>
              <View style={styles.circuitStat}>
                <Text style={[styles.circuitStatValue, { color: c.success }]}>
                  {circuitTests.filter(c => c.status === "ok").length}
                </Text>
                <Text style={styles.circuitStatLabel}>OK</Text>
              </View>
              <View style={styles.circuitStat}>
                <Text style={[styles.circuitStatValue, { color: c.warning }]}>
                  {circuitTests.filter(c => c.status === "warning").length}
                </Text>
                <Text style={styles.circuitStatLabel}>Atenção</Text>
              </View>
              <View style={styles.circuitStat}>
                <Text style={[styles.circuitStatValue, { color: c.danger }]}>
                  {circuitTests.filter(c => c.status === "fault").length}
                </Text>
                <Text style={styles.circuitStatLabel}>Falha</Text>
              </View>
              <View style={styles.circuitStat}>
                <Text style={[styles.circuitStatValue, { color: c.textMuted }]}>
                  {circuitTests.filter(c => c.status === "untested").length}
                </Text>
                <Text style={styles.circuitStatLabel}>Não testado</Text>
              </View>
            </View>
            {circuitTests.map((test) => (
              <CircuitTestItem
                key={test.id}
                test={test}
                onRun={runCircuitTest}
                onToggleAuto={toggleAutoTest}
              />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: c.background,
  },
  content: {
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: c.text,
  },
  clearBtn: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: c.danger,
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: c.backgroundCard,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderRadius: 8,
  },
  tabBtnActive: {
    backgroundColor: c.tint,
  },
  tabText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: c.textSecondary,
  },
  tabTextActive: {
    color: c.background,
  },
  alertCard: {
    backgroundColor: c.backgroundCard,
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: c.border,
  },
  alertIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  alertContent: {
    flex: 1,
    gap: 4,
  },
  alertHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  alertTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: c.text,
    flex: 1,
  },
  alertTime: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: c.textMuted,
    marginLeft: 8,
  },
  alertMessage: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: c.textSecondary,
    lineHeight: 17,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginTop: 4,
    flexShrink: 0,
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: c.text,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: c.textSecondary,
    textAlign: "center",
  },
  circuitSummary: {
    backgroundColor: c.backgroundCard,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    marginBottom: 14,
    borderWidth: 1,
    borderColor: c.border,
  },
  circuitStat: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  circuitStatValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
  },
  circuitStatLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    color: c.textSecondary,
  },
  circuitCard: {
    backgroundColor: c.backgroundCard,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: c.border,
    gap: 12,
  },
  circuitHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  circuitStatusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 3,
    flexShrink: 0,
  },
  circuitInfo: {
    flex: 1,
    gap: 2,
  },
  circuitName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: c.text,
  },
  circuitDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: c.textSecondary,
  },
  circuitTime: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    color: c.textMuted,
    marginTop: 2,
  },
  circuitActions: {
    alignItems: "flex-end",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  circuitFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  autoToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  miniToggle: {
    width: 28,
    height: 16,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  miniToggleOn: {
    backgroundColor: c.tint,
  },
  autoLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: c.textSecondary,
  },
  testBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: `${c.tint}15`,
    borderWidth: 1,
    borderColor: `${c.tint}30`,
  },
  testBtnLoading: {
    backgroundColor: "rgba(255,255,255,0.04)",
    borderColor: c.border,
  },
  testBtnText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: c.tint,
  },
});
