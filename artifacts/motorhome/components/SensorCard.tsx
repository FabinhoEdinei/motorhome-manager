import { Feather } from "@expo/vector-icons";
import React, { useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import Colors from "@/constants/colors";

const c = Colors.light;

interface SensorCardProps {
  label: string;
  value: number;
  unit: string;
  icon: string;
  color: string;
  isPercentage?: boolean;
  subtitle?: string;
}

export function SensorCard({
  label,
  value,
  unit,
  icon,
  color,
  isPercentage = false,
  subtitle,
}: SensorCardProps) {
  const progressWidth = useSharedValue(0);
  const displayValue = isPercentage ? Math.round(value) : value;

  useEffect(() => {
    if (isPercentage) {
      progressWidth.value = withSpring(value / 100, { damping: 15 });
    }
  }, [value, isPercentage]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value * 100}%`,
  }));

  const statusColor =
    isPercentage && value < 20
      ? c.danger
      : isPercentage && value < 40
      ? c.warning
      : color;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.iconWrap, { backgroundColor: `${color}22` }]}>
          <Feather name={icon as any} size={18} color={color} />
        </View>
        <Text style={styles.label}>{label}</Text>
      </View>

      <View style={styles.valueRow}>
        <Text style={[styles.value, { color: statusColor }]}>
          {displayValue}
        </Text>
        <Text style={styles.unit}>{unit}</Text>
      </View>

      {subtitle && (
        <Text style={styles.subtitle}>{subtitle}</Text>
      )}

      {isPercentage && (
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressBar,
              { backgroundColor: statusColor },
              barStyle,
            ]}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: c.backgroundCard,
    borderRadius: 16,
    padding: 16,
    flex: 1,
    borderWidth: 1,
    borderColor: c.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: c.textSecondary,
    flex: 1,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
    marginBottom: 4,
  },
  value: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    lineHeight: 32,
  },
  unit: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: c.textSecondary,
    marginBottom: 3,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: c.textMuted,
    marginBottom: 8,
  },
  progressTrack: {
    height: 4,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 2,
    marginTop: 8,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: 2,
  },
});
