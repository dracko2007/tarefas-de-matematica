// ProfileScreen.tsx — Tela de perfil

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useStudentStore } from "../store/studentStore";

export function ProfileScreen({ navigation }: any) {
  const { student, xp, loadStudent } = useStudentStore();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        await loadStudent();
        // Simular carregamento de estatísticas
        setStats({
          accuracy: 82.5,
          streak: 7,
          lessonsCompleted: 18,
          hoursStudied: 24.5,
          lastLogin: new Date().toLocaleDateString("pt-BR"),
        });
      } catch (e) {
        console.error("Erro ao carregar perfil:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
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
      {/* Header com Avatar */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {student?.name?.slice(0, 2).toUpperCase() || "AL"}
          </Text>
        </View>
        <View style={styles.nameContainer}>
          <Text style={styles.studentName}>{student?.name || "Aluno"}</Text>
          <Text style={styles.studentLevel}>Nível Iniciante</Text>
        </View>
      </View>

      {/* Estatísticas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>📊 Estatísticas</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>⭐</Text>
            <Text style={styles.statValue}>{xp}</Text>
            <Text style={styles.statName}>XP Total</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>📚</Text>
            <Text style={styles.statValue}>{stats?.lessonsCompleted || 0}</Text>
            <Text style={styles.statName}>Lições</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>✅</Text>
            <Text style={styles.statValue}>{stats?.accuracy || 0}%</Text>
            <Text style={styles.statName}>Precisão</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statIcon}>🔥</Text>
            <Text style={styles.statValue}>{stats?.streak || 0}</Text>
            <Text style={styles.statName}>Sequência</Text>
          </View>
        </View>
      </View>

      {/* Informações */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ℹ️ Informações</Text>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Horas de Estudo</Text>
          <Text style={styles.infoValue}>{stats?.hoursStudied || 0}h</Text>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.infoLabel}>Último Acesso</Text>
          <Text style={styles.infoValue}>{stats?.lastLogin}</Text>
        </View>
      </View>

      {/* Ações */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionBtnText}>⚙️ Configurações</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <Text style={styles.actionBtnText}>📞 Suporte</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutBtn}>
          <Text style={styles.logoutBtnText}>🚪 Sair</Text>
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
  },
  header: {
    backgroundColor: "#667eea",
    paddingVertical: 30,
    paddingHorizontal: 16,
    paddingTop: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
  },
  nameContainer: {
    flex: 1,
  },
  studentName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
  studentLevel: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#333",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  statBox: {
    width: "48%",
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#667eea",
  },
  statName: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  infoCard: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 14,
    color: "#666",
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  actionBtn: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
    alignItems: "center",
  },
  actionBtnText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#667eea",
  },
  logoutBtn: {
    backgroundColor: "#f59f00",
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
    alignItems: "center",
    marginTop: 8,
  },
  logoutBtnText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
  },
});
