import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import Colors from "@/constants/colors";
import { LightZone } from "@/context/MotorHomeContext";

const c = Colors.light;

interface Props {
  zone: LightZone;
  onToggle: (id: string) => void;
  onBrightnessChange: (id: string, brightness: number) => void;
}

export function LightZoneCard({ zone, onToggle, onBrightnessChange }: Props) {
  const opacity = useSharedValue(zone.isOn ? zone.brightness / 100 : 0.2);
  const glowStyle = useAnimatedStyle(() => ({
    opacity: withTiming(opacity.value, { duration: 300 }),
  }));

  const handleToggle = () => {
    opacity.value = zone.isOn ? 0.2 : zone.brightness / 100;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onToggle(zone.id);
  };

  const lightColor = "#FFD580";
  const steps = [25, 50, 75, 100];

  return (
    <View style={[styles.card, zone.isOn && styles.cardOn]}>
      <Animated.View style={[styles.glow, glowStyle]} />

      <View style={styles.header}>
        <View
          style={[
            styles.iconWrap,
            {
              backgroundColor: zone.isOn
                ? `${lightColor}25`
                : "rgba(255,255,255,0.05)",
            },
          ]}
        >
          <Feather
            name={zone.icon as any}
            size={18}
            color={zone.isOn ? lightColor : c.textMuted}
          />
        </View>
        <Text style={[styles.name, zone.isOn ? styles.nameOn : styles.nameOff]}>
          {zone.name}
        </Text>
        <Pressable onPress={handleToggle} hitSlop={12} style={styles.toggle}>
          <View
            style={[styles.toggleTrack, zone.isOn && styles.toggleTrackOn]}
          >
            <View
              style={[styles.toggleThumb, zone.isOn && styles.toggleThumbOn]}
            />
          </View>
        </Pressable>
      </View>

      {zone.isOn && (
        <View style={styles.brightnessRow}>
          {steps.map((step) => (
            <Pressable
              key={step}
              onPress={() => {
                Haptics.selectionAsync();
                onBrightnessChange(zone.id, step);
              }}
              style={[
                styles.brightnessBtn,
                zone.brightness >= step && styles.brightnessBtnActive,
              ]}
            >
              <View
                style={[
                  styles.brightnessFill,
                  {
                    opacity: step / 100,
                    backgroundColor:
                      zone.brightness >= step ? lightColor : "transparent",
                  },
                ]}
              />
            </Pressable>
          ))}
          <Text style={styles.brightnessText}>{zone.brightness}%</Text>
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
    borderWidth: 1,
    borderColor: c.border,
    overflow: "hidden",
  },
  cardOn: {
    borderColor: "rgba(255,213,128,0.2)",
  },
  glow: {
    position: "absolute",
    top: -20,
    right: -20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFD580",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    flex: 1,
  },
  nameOn: {
    color: c.text,
  },
  nameOff: {
    color: c.textMuted,
  },
  toggle: {},
  toggleTrack: {
    width: 44,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 3,
    justifyContent: "center",
  },
  toggleTrackOn: {
    backgroundColor: "#FFD580",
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
  brightnessRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
  },
  brightnessBtn: {
    flex: 1,
    height: 24,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.06)",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  brightnessBtnActive: {
    borderColor: "rgba(255,213,128,0.3)",
  },
  brightnessFill: {
    flex: 1,
    borderRadius: 4,
  },
  brightnessText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    color: "#FFD580",
    minWidth: 32,
    textAlign: "right",
  },
});
