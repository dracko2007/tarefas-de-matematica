// HomeScreen.tsx — Tela inicial do app Mobile

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useStudentStore } from "../store/studentStore";

export function HomeScreen({ navigation }: any) {
  const { student, xp, fetchProgress } = useStudentStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        await fetchProgress();
      } catch (e) {
        console.error("Erro ao carregar progresso:", e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#667eea" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>👋 Olá, {student?.name || "Aluno"}!</Text>
        <View style={styles.xpBadge}>
          <Text style={styles.xpText}>⭐ {xp} XP</Text>
        </View>
      </View>

      {/* Menu de Matérias */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📚 Escolha uma Matéria</Text>
        <View style={styles.subjectsGrid}>
          {[
            { id: "math", name: "Matemática", icon: "🧮", color: "#667eea" },
            { id: "english", name: "Inglês", icon: "🗣️", color: "#f59f00" },
            { id: "portuguese", name: "Português", icon: "📖", color: "#e64980" },
            { id: "japanese", name: "Japonês", icon: "🇯🇵", color: "#1971c2" },
          ].map((subject) => (
            <TouchableOpacity
              key={subject.id}
              style={[styles.subjectCard, { borderLeftColor: subject.color }]}
              onPress={() =>
                navigation.navigate("Exercise", { subject: subject.id })
              }
            >
              <Text style={styles.subjectIcon}>{subject.icon}</Text>
              <Text style={styles.subjectName}>{subject.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Progresso Hoje</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statLabel}>Exercícios</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>0%</Text>
            <Text style={styles.statLabel}>Precisão</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>0 min</Text>
            <Text style={styles.statLabel}>Estudo</Text>
          </View>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => navigation.navigate("Leaderboard")}
        >
          <Text style={styles.primaryBtnText}>🏆 Ver Ranking</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate("Profile")}
        >
          <Text style={styles.secondaryBtnText}>👤 Meu Perfil</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#667eea",
    padding: 20,
    paddingTop: 40,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
  xpBadge: {
    backgroundColor: "rgba(255,255,255,0.3)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  xpText: {
    color: "white",
    fontWeight: "bold",
  },
  section: {
    padding: 16,
    marginVertical: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#333",
  },
  subjectsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  subjectCard: {
    width: "48%",
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: "center",
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  subjectIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statCard: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 4,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#667eea",
  },
  statLabel: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  primaryBtn: {
    backgroundColor: "#667eea",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 8,
  },
  primaryBtnText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  secondaryBtn: {
    backgroundColor: "white",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginVertical: 8,
    borderWidth: 1,
    borderColor: "#667eea",
  },
  secondaryBtnText: {
    color: "#667eea",
    fontSize: 16,
    fontWeight: "bold",
  },
});
