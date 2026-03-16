import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { LightZoneCard } from "@/components/LightZoneCard";
import Colors from "@/constants/colors";
import { useMotorHome } from "@/context/MotorHomeContext";

const c = Colors.light;

export default function LightsScreen() {
  const { lightZones, toggleLight, setLightBrightness } = useMotorHome();
  const insets = useSafeAreaInsets();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const onCount = lightZones.filter((l) => l.isOn).length;
  const totalZones = lightZones.length;

  const allOn = onCount === totalZones;
  const allOff = onCount === 0;

  const handleAllOn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    lightZones.forEach((l) => {
      if (!l.isOn) toggleLight(l.id);
    });
  };

  const handleAllOff = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    lightZones.forEach((l) => {
      if (l.isOn) toggleLight(l.id);
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 34 + 84 : 120 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Iluminação</Text>

      {/* Summary banner */}
      <View style={styles.banner}>
        <View style={styles.bannerLeft}>
          <Feather name="sun" size={20} color="#FFD580" />
          <View>
            <Text style={styles.bannerCount}>
              {onCount}/{totalZones} zonas ativas
            </Text>
            <Text style={styles.bannerSub}>Toque para ajustar cada zona</Text>
          </View>
        </View>
        <View style={styles.bannerActions}>
          <Pressable
            onPress={handleAllOn}
            disabled={allOn}
            style={[styles.allBtn, allOn && styles.allBtnDisabled]}
          >
            <Text style={[styles.allBtnText, allOn && styles.allBtnTextDisabled]}>
              Ligar
            </Text>
          </Pressable>
          <Pressable
            onPress={handleAllOff}
            disabled={allOff}
            style={[styles.allBtn, allOff && styles.allBtnDisabled]}
          >
            <Text style={[styles.allBtnText, allOff && styles.allBtnTextDisabled]}>
              Desligar
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Light zone cards */}
      {lightZones.map((zone) => (
        <View key={zone.id} style={styles.zoneWrapper}>
          <LightZoneCard
            zone={zone}
            onToggle={toggleLight}
            onBrightnessChange={setLightBrightness}
          />
        </View>
      ))}

      {lightZones.length === 0 && (
        <View style={styles.empty}>
          <Feather name="sun" size={40} color={c.textMuted} />
          <Text style={styles.emptyText}>Nenhuma zona configurada</Text>
        </View>
      )}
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
  banner: {
    backgroundColor: c.backgroundCard,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(255,213,128,0.15)",
    gap: 12,
  },
  bannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  bannerCount: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: c.text,
  },
  bannerSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: c.textSecondary,
    marginTop: 2,
  },
  bannerActions: {
    flexDirection: "row",
    gap: 8,
  },
  allBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: "#FFD580",
  },
  allBtnDisabled: {
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  allBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: "#0A0E17",
  },
  allBtnTextDisabled: {
    color: c.textMuted,
  },
  zoneWrapper: {
    marginBottom: 10,
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: c.textMuted,
  },
});
