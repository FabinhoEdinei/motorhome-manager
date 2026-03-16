import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import Colors from "@/constants/colors";
import { Equipment } from "@/context/MotorHomeContext";

const c = Colors.light;

interface Props {
  item: Equipment;
  onToggle: (id: string) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function EquipmentToggle({ item, onToggle }: Props) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSpring(0.93, { damping: 10 }, () => {
      scale.value = withSpring(1, { damping: 10 });
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle(item.id);
  };

  const categoryColors: Record<string, string> = {
    power: c.warning,
    appliance: c.accentBlue,
    climate: "#A78BFA",
    security: c.success,
  };

  const color = categoryColors[item.category] || c.tint;

  return (
    <AnimatedPressable
      onPress={handlePress}
      style={[styles.card, item.isOn && styles.cardOn, animStyle]}
    >
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: item.isOn ? `${color}30` : "rgba(255,255,255,0.05)" },
        ]}
      >
        <Feather
          name={item.icon as any}
          size={22}
          color={item.isOn ? color : c.textMuted}
        />
      </View>

      <Text
        style={[styles.name, item.isOn ? styles.nameOn : styles.nameOff]}
        numberOfLines={2}
      >
        {item.name}
      </Text>

      {item.power && item.isOn && (
        <Text style={styles.power}>{item.power}W</Text>
      )}

      <View style={[styles.statusDot, item.isOn && { backgroundColor: color }]} />
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: c.backgroundCard,
    borderRadius: 16,
    padding: 14,
    alignItems: "flex-start",
    borderWidth: 1,
    borderColor: c.border,
    gap: 8,
    flex: 1,
    minHeight: 110,
  },
  cardOn: {
    borderColor: "rgba(255,255,255,0.15)",
    backgroundColor: c.backgroundElevated,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    lineHeight: 17,
    flex: 1,
  },
  nameOn: {
    color: c.text,
  },
  nameOff: {
    color: c.textMuted,
  },
  power: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: c.textSecondary,
  },
  statusDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
});
