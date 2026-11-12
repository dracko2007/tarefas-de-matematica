// LeaderboardScreen.tsx — Tela de ranking

import React from "react";
import { View, Text, ScrollView, StyleSheet, FlatList } from "react-native";

interface LeaderboardEntry {
  rank: number;
  name: string;
  xp: number;
  badge?: string;
}

const MOCK_DATA: LeaderboardEntry[] = [
  { rank: 1, name: "Ana Silva", xp: 5430, badge: "🥇" },
  { rank: 2, name: "Carlos Santos", xp: 4890, badge: "🥈" },
  { rank: 3, name: "Maria Oliveira", xp: 4560, badge: "🥉" },
  { rank: 4, name: "João Costa", xp: 3890 },
  { rank: 5, name: "Elena Rodriguez", xp: 3450 },
];

export function LeaderboardScreen() {
  const renderItem = ({ item }: { item: LeaderboardEntry }) => (
    <View style={styles.rankItem}>
      <Text style={styles.rankNumber}>#{item.rank}</Text>
      <View style={styles.rankInfo}>
        <Text style={styles.rankName}>{item.name}</Text>
        <Text style={styles.rankXp}>{item.xp} XP</Text>
      </View>
      {item.badge && <Text style={styles.badge}>{item.badge}</Text>}
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🏆 Ranking Global</Text>
        <Text style={styles.subtitle}>Veja quem está em 1º lugar!</Text>
      </View>

      <FlatList
        data={MOCK_DATA}
        renderItem={renderItem}
        keyExtractor={(item) => item.rank.toString()}
        scrollEnabled={false}
        style={styles.list}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#667eea",
    padding: 20,
    paddingTop: 40,
    alignItems: "center",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "white",
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
  },
  list: {
    padding: 16,
  },
  rankItem: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  rankNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#667eea",
    width: 40,
  },
  rankInfo: {
    flex: 1,
    marginLeft: 12,
  },
  rankName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  rankXp: {
    fontSize: 14,
    color: "#999",
    marginTop: 4,
  },
  badge: {
    fontSize: 24,
  },
});
