import { Feather } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  Pressable,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EquipmentToggle } from "@/components/EquipmentToggle";
import Colors from "@/constants/colors";
import { Equipment, useMotorHome } from "@/context/MotorHomeContext";

const c = Colors.light;

type Category = "all" | "power" | "appliance" | "climate" | "security";

const CATEGORIES: { key: Category; label: string; icon: string }[] = [
  { key: "all", label: "Todos", icon: "grid" },
  { key: "power", label: "Energia", icon: "zap" },
  { key: "appliance", label: "Eletro", icon: "tv" },
  { key: "climate", label: "Clima", icon: "wind" },
  { key: "security", label: "Segurança", icon: "shield" },
];

export default function EquipmentScreen() {
  const { equipment, toggleEquipment } = useMotorHome();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Category>("all");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = filter === "all" ? equipment : equipment.filter((e) => e.category === filter);
  const onCount = equipment.filter((e) => e.isOn).length;
  const totalPower = equipment
    .filter((e) => e.isOn && e.power)
    .reduce((sum, e) => sum + (e.power ?? 0), 0);

  const pairs: Equipment[][] = [];
  for (let i = 0; i < filtered.length; i += 2) {
    pairs.push(filtered.slice(i, i + 2));
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 34 + 84 : 120 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Equipamentos</Text>

      {/* Summary */}
      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{onCount}</Text>
          <Text style={styles.summaryLabel}>Ligados</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>{equipment.length - onCount}</Text>
          <Text style={styles.summaryLabel}>Desligados</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryValue, { color: c.warning }]}>{totalPower}W</Text>
          <Text style={styles.summaryLabel}>Consumo</Text>
        </View>
      </View>

      {/* Filter pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterScroll}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat.key}
            onPress={() => setFilter(cat.key)}
            style={[styles.pill, filter === cat.key && styles.pillActive]}
          >
            <Feather
              name={cat.icon as any}
              size={13}
              color={filter === cat.key ? c.background : c.textSecondary}
            />
            <Text
              style={[
                styles.pillText,
                filter === cat.key && styles.pillTextActive,
              ]}
            >
              {cat.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Grid */}
      {pairs.map((pair, idx) => (
        <View key={idx} style={styles.row}>
          {pair.map((item) => (
            <EquipmentToggle
              key={item.id}
              item={item}
              onToggle={toggleEquipment}
            />
          ))}
          {pair.length === 1 && <View style={{ flex: 1 }} />}
        </View>
      ))}

      {filtered.length === 0 && (
        <View style={styles.empty}>
          <Feather name="inbox" size={40} color={c.textMuted} />
          <Text style={styles.emptyText}>Nenhum equipamento</Text>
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
  summary: {
    backgroundColor: c.backgroundCard,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: c.border,
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  summaryValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: c.text,
  },
  summaryLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: c.textSecondary,
  },
  summaryDivider: {
    width: 1,
    height: 30,
    backgroundColor: c.border,
  },
  filterScroll: {
    marginBottom: 14,
    marginHorizontal: -16,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: c.backgroundCard,
    borderWidth: 1,
    borderColor: c.border,
  },
  pillActive: {
    backgroundColor: c.tint,
    borderColor: c.tint,
  },
  pillText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: c.textSecondary,
  },
  pillTextActive: {
    color: c.background,
  },
  row: {
    flexDirection: "row",
    gap: 10,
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
