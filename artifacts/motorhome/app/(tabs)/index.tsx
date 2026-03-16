import { Feather } from "@expo/vector-icons";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SensorCard } from "@/components/SensorCard";
import Colors from "@/constants/colors";
import { useMotorHome } from "@/context/MotorHomeContext";

const c = Colors.light;

function ConnectionDot({ status }: { status: string }) {
  const opacity = useSharedValue(1);
  React.useEffect(() => {
    if (status === "connecting") {
      opacity.value = withRepeat(
        withSequence(
          withTiming(0.2, { duration: 600 }),
          withTiming(1, { duration: 600 })
        ),
        -1
      );
    } else {
      opacity.value = withTiming(1);
    }
  }, [status]);

  const animStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));
  const dotColor =
    status === "connected"
      ? c.success
      : status === "connecting"
      ? c.warning
      : c.danger;

  return (
    <Animated.View
      style={[styles.dot, { backgroundColor: dotColor }, animStyle]}
    />
  );
}

export default function DashboardScreen() {
  const { sensors, connectionStatus, refreshSensors } = useMotorHome();
  const insets = useSafeAreaInsets();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const totalPower = 150 + 60 + 45 + 3 + 5; // active equipment
  const solarPercent = Math.round((sensors.solarPower / 400) * 100);

  return (
    <ScrollView
      style={[styles.container]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 34 + 84 : 120 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Motorhome</Text>
          <View style={styles.statusRow}>
            <ConnectionDot status={connectionStatus} />
            <Text style={styles.statusText}>
              {connectionStatus === "connected"
                ? "Conectado"
                : connectionStatus === "connecting"
                ? "Conectando..."
                : "Desconectado"}
            </Text>
          </View>
        </View>
        <Pressable onPress={refreshSensors} style={styles.refreshBtn}>
          <Feather name="refresh-cw" size={18} color={c.textSecondary} />
        </Pressable>
      </View>

      {/* Last update */}
      <Text style={styles.updateText}>
        Atualizado:{" "}
        {new Date(sensors.lastUpdated).toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })}
      </Text>

      {/* Main sensors */}
      <Text style={styles.sectionTitle}>Recursos Principais</Text>
      <View style={styles.cardRow}>
        <SensorCard
          label="Água"
          value={sensors.waterLevel}
          unit="%"
          icon="droplets"
          color={c.accentBlue}
          isPercentage
          subtitle={`${Math.round(sensors.waterLevel * 2.5)}L restantes`}
        />
        <SensorCard
          label="Bateria"
          value={sensors.batteryLevel}
          unit="%"
          icon="battery-charging"
          color={c.success}
          isPercentage
          subtitle={`${sensors.batteryVoltage}V`}
        />
      </View>

      <View style={styles.cardRow}>
        <SensorCard
          label="Energia Solar"
          value={Math.round(sensors.solarPower)}
          unit="W"
          icon="sun"
          color={c.warning}
          subtitle={`${sensors.solarVoltage}V · ${solarPercent}% cap.`}
        />
        <SensorCard
          label="Consumo"
          value={totalPower}
          unit="W"
          icon="activity"
          color={c.accent}
          subtitle="Equipamentos ligados"
        />
      </View>

      {/* Temperature section */}
      <Text style={styles.sectionTitle}>Temperatura</Text>
      <View style={styles.tempRow}>
        <View style={styles.tempCard}>
          <Feather name="thermometer" size={16} color={c.accent} />
          <Text style={styles.tempLabel}>Externa</Text>
          <Text style={styles.tempValue}>
            {sensors.externalTemperature.toFixed(1)}°C
          </Text>
        </View>
        <View style={styles.tempCard}>
          <Feather name="home" size={16} color={c.tint} />
          <Text style={styles.tempLabel}>Interna</Text>
          <Text style={styles.tempValue}>
            {sensors.internalTemperature.toFixed(1)}°C
          </Text>
        </View>
        <View style={styles.tempCard}>
          <Feather name="droplet" size={16} color={c.accentBlue} />
          <Text style={styles.tempLabel}>Água</Text>
          <Text style={styles.tempValue}>
            {sensors.waterTemperature.toFixed(1)}°C
          </Text>
        </View>
      </View>

      {/* Energy balance */}
      <Text style={styles.sectionTitle}>Balanço Energético</Text>
      <View style={styles.balanceCard}>
        <View style={styles.balanceRow}>
          <View style={styles.balanceItem}>
            <Feather name="arrow-down-circle" size={18} color={c.success} />
            <View style={styles.balanceInfo}>
              <Text style={styles.balanceLabel}>Entrada Solar</Text>
              <Text style={[styles.balanceValue, { color: c.success }]}>
                +{Math.round(sensors.solarPower)}W
              </Text>
            </View>
          </View>
          <View style={styles.balanceDivider} />
          <View style={styles.balanceItem}>
            <Feather name="arrow-up-circle" size={18} color={c.accent} />
            <View style={styles.balanceInfo}>
              <Text style={styles.balanceLabel}>Consumo Total</Text>
              <Text style={[styles.balanceValue, { color: c.accent }]}>
                -{totalPower}W
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.netRow}>
          <Text style={styles.netLabel}>Balanço Líquido</Text>
          <Text
            style={[
              styles.netValue,
              {
                color:
                  sensors.solarPower - totalPower >= 0 ? c.success : c.danger,
              },
            ]}
          >
            {sensors.solarPower - totalPower >= 0 ? "+" : ""}
            {Math.round(sensors.solarPower - totalPower)}W
          </Text>
        </View>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 4,
  },
  greeting: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: c.text,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: c.textSecondary,
  },
  refreshBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.backgroundCard,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: c.border,
  },
  updateText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: c.textMuted,
    marginBottom: 24,
  },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: c.textSecondary,
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  cardRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  tempRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  tempCard: {
    flex: 1,
    backgroundColor: c.backgroundCard,
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: c.border,
  },
  tempLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: c.textSecondary,
  },
  tempValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: c.text,
  },
  balanceCard: {
    backgroundColor: c.backgroundCard,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: c.border,
    gap: 14,
  },
  balanceRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  balanceItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  balanceInfo: {
    gap: 2,
  },
  balanceLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: c.textSecondary,
  },
  balanceValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
  },
  balanceDivider: {
    width: 1,
    height: 36,
    backgroundColor: c.border,
    marginHorizontal: 12,
  },
  netRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: c.border,
  },
  netLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: c.textSecondary,
  },
  netValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
  },
});
