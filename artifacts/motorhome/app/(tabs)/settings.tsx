import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { useMotorHome } from "@/context/MotorHomeContext";

const c = Colors.light;

function SettingRow({
  label,
  value,
  onToggle,
  isToggle = false,
  subLabel,
}: {
  label: string;
  value?: string | boolean;
  onToggle?: () => void;
  isToggle?: boolean;
  subLabel?: string;
}) {
  return (
    <Pressable
      onPress={isToggle ? onToggle : undefined}
      style={styles.settingRow}
    >
      <View style={styles.settingInfo}>
        <Text style={styles.settingLabel}>{label}</Text>
        {subLabel && <Text style={styles.settingSubLabel}>{subLabel}</Text>}
      </View>
      {isToggle ? (
        <View style={[styles.toggle, value === true && styles.toggleOn]}>
          <View style={[styles.toggleThumb, value === true && styles.toggleThumbOn]} />
        </View>
      ) : (
        <Text style={styles.settingValue}>{value as string}</Text>
      )}
    </Pressable>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  unit,
  onIncrease,
  onDecrease,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onIncrease: () => void;
  onDecrease: () => void;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      <View style={styles.stepper}>
        <Pressable
          onPress={() => {
            Haptics.selectionAsync();
            onDecrease();
          }}
          disabled={value <= min}
          style={styles.stepBtn}
        >
          <Feather name="minus" size={14} color={value <= min ? c.textMuted : c.text} />
        </Pressable>
        <Text style={styles.stepValue}>
          {value}
          {unit}
        </Text>
        <Pressable
          onPress={() => {
            Haptics.selectionAsync();
            onIncrease();
          }}
          disabled={value >= max}
          style={styles.stepBtn}
        >
          <Feather name="plus" size={14} color={value >= max ? c.textMuted : c.text} />
        </Pressable>
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const { config, connectionStatus, updateConfig } = useMotorHome();
  const insets = useSafeAreaInsets();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const connectionColor =
    connectionStatus === "connected"
      ? c.success
      : connectionStatus === "connecting"
      ? c.warning
      : c.danger;

  const connectionLabel =
    connectionStatus === "connected"
      ? "Conectado"
      : connectionStatus === "connecting"
      ? "Conectando..."
      : "Desconectado";

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 34 + 84 : 120 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Configurações</Text>

      {/* Connection Status */}
      <View style={styles.connectionCard}>
        <View style={styles.connectionLeft}>
          <View style={[styles.connDot, { backgroundColor: connectionColor }]} />
          <View>
            <Text style={styles.connTitle}>Status da Conexão</Text>
            <Text style={[styles.connStatus, { color: connectionColor }]}>
              {connectionLabel}
            </Text>
          </View>
        </View>
        <Feather name="wifi" size={20} color={connectionColor} />
      </View>

      {/* Connectivity */}
      <Section title="Conectividade">
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Dispositivo Bluetooth</Text>
            <Text style={styles.settingSubLabel}>Sensores via BT</Text>
          </View>
          <View style={styles.deviceBadge}>
            <Feather name="bluetooth" size={12} color={c.accentBlue} />
            <Text style={styles.deviceText}>{config.bluetoothDevice}</Text>
          </View>
        </View>
        <View style={[styles.settingRow, styles.settingRowLast]}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Dispositivo WiFi</Text>
            <Text style={styles.settingSubLabel}>Sensores via WiFi</Text>
          </View>
          <View style={styles.deviceBadge}>
            <Feather name="wifi" size={12} color={c.tint} />
            <Text style={styles.deviceText}>{config.wifiDevice}</Text>
          </View>
        </View>
      </Section>

      {/* Alerts & thresholds */}
      <Section title="Limites de Alerta">
        <SliderRow
          label="Água baixa"
          value={config.waterLowAlert}
          min={5}
          max={50}
          unit="%"
          onDecrease={() => updateConfig({ waterLowAlert: Math.max(5, config.waterLowAlert - 5) })}
          onIncrease={() => updateConfig({ waterLowAlert: Math.min(50, config.waterLowAlert + 5) })}
        />
        <SliderRow
          label="Bateria baixa"
          value={config.batteryLowAlert}
          min={5}
          max={50}
          unit="%"
          onDecrease={() => updateConfig({ batteryLowAlert: Math.max(5, config.batteryLowAlert - 5) })}
          onIncrease={() => updateConfig({ batteryLowAlert: Math.min(50, config.batteryLowAlert + 5) })}
        />
        <SliderRow
          label="Solar mínimo"
          value={config.solarLowAlert}
          min={10}
          max={200}
          unit="W"
          onDecrease={() => updateConfig({ solarLowAlert: Math.max(10, config.solarLowAlert - 10) })}
          onIncrease={() => updateConfig({ solarLowAlert: Math.min(200, config.solarLowAlert + 10) })}
        />
      </Section>

      {/* Automation */}
      <Section title="Automação">
        <SettingRow
          label="Testes automáticos"
          subLabel="Testar circuitos nos intervalos configurados"
          isToggle
          value={config.autoTestEnabled}
          onToggle={() => {
            Haptics.selectionAsync();
            updateConfig({ autoTestEnabled: !config.autoTestEnabled });
          }}
        />
        <SettingRow
          label="Notificações"
          subLabel="Alertas por push notification"
          isToggle
          value={config.notifications}
          onToggle={() => {
            Haptics.selectionAsync();
            updateConfig({ notifications: !config.notifications });
          }}
        />
      </Section>

      {/* Preferences */}
      <Section title="Preferências">
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>Unidade de temperatura</Text>
          <View style={styles.segmentRow}>
            <Pressable
              onPress={() => updateConfig({ temperatureUnit: "C" })}
              style={[
                styles.segment,
                config.temperatureUnit === "C" && styles.segmentActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  config.temperatureUnit === "C" && styles.segmentTextActive,
                ]}
              >
                °C
              </Text>
            </Pressable>
            <Pressable
              onPress={() => updateConfig({ temperatureUnit: "F" })}
              style={[
                styles.segment,
                config.temperatureUnit === "F" && styles.segmentActive,
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  config.temperatureUnit === "F" && styles.segmentTextActive,
                ]}
              >
                °F
              </Text>
            </Pressable>
          </View>
        </View>
      </Section>

      {/* About */}
      <View style={styles.aboutCard}>
        <Text style={styles.aboutTitle}>Motorhome Manager</Text>
        <Text style={styles.aboutVersion}>v1.0.0</Text>
        <Text style={styles.aboutDesc}>
          Sistema inteligente de monitoramento e controle para motorhomes. Conecta via Bluetooth e WiFi para gerenciar sensores, equipamentos e iluminação.
        </Text>
      </View>
    </ScrollView>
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
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: c.text,
    marginBottom: 16,
  },
  connectionCard: {
    backgroundColor: c.backgroundCard,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: c.border,
  },
  connectionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  connDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  connTitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: c.textSecondary,
  },
  connStatus: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: c.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  sectionCard: {
    backgroundColor: c.backgroundCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
    gap: 12,
  },
  settingRowLast: {
    borderBottomWidth: 0,
  },
  settingInfo: {
    flex: 1,
    gap: 2,
  },
  settingLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: c.text,
  },
  settingSubLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: c.textSecondary,
  },
  settingValue: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: c.textSecondary,
  },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 3,
    justifyContent: "center",
  },
  toggleOn: {
    backgroundColor: c.tint,
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.3)",
    alignSelf: "flex-start",
  },
  toggleThumbOn: {
    backgroundColor: "#0A0E17",
    alignSelf: "flex-end",
  },
  deviceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.06)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  deviceText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    color: c.textSecondary,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  stepValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: c.text,
    minWidth: 44,
    textAlign: "center",
  },
  segmentRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 8,
    padding: 2,
    gap: 2,
  },
  segment: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 6,
  },
  segmentActive: {
    backgroundColor: c.tint,
  },
  segmentText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: c.textSecondary,
  },
  segmentTextActive: {
    color: c.background,
  },
  aboutCard: {
    backgroundColor: c.backgroundCard,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: c.border,
    marginBottom: 16,
  },
  aboutTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: c.text,
  },
  aboutVersion: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: c.textMuted,
  },
  aboutDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: c.textSecondary,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 4,
  },
});
