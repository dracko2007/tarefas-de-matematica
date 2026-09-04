// ExerciseScreen.tsx — Tela de exercícios

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { useStudentStore } from "../store/studentStore";

export function ExerciseScreen({ route, navigation }: any) {
  const { subject } = route.params;
  const { addXp } = useStudentStore();
  const [problem, setProblem] = useState<any>(null);
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    loadProblem();
  }, [subject]);

  const loadProblem = async () => {
    setLoading(true);
    try {
      // Simular carregamento de exercício
      setProblem({
        id: Math.random().toString(),
        question: `Quanto é 5 + 3?`,
        answer: "8",
        type: "multiple",
        choices: ["7", "8", "9", "10"],
      });
    } catch (e) {
      console.error("Erro ao carregar exercício:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (selected: string) => {
    const isCorrect = selected === problem.answer;
    setFeedback({
      ok: isCorrect,
      text: isCorrect ? "✅ Parabéns!" : `❌ A resposta correta é ${problem.answer}`,
    });

    if (isCorrect) {
      addXp(10);
    }

    setTimeout(() => {
      setFeedback(null);
      loadProblem();
    }, 2000);
  };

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
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backBtn}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.subject}>📚 {subject}</Text>
      </View>

      {/* Problema */}
      <View style={styles.problemContainer}>
        <Text style={styles.problemText}>{problem.question}</Text>
      </View>

      {/* Opções */}
      <View style={styles.choicesContainer}>
        {problem.choices?.map((choice: string) => (
          <TouchableOpacity
            key={choice}
            style={styles.choiceBtn}
            onPress={() => handleAnswer(choice)}
            disabled={!!feedback}
          >
            <Text style={styles.choiceText}>{choice}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Feedback */}
      {feedback && (
        <View style={[styles.feedback, feedback.ok ? styles.feedbackOk : styles.feedbackError]}>
          <Text style={styles.feedbackText}>{feedback.text}</Text>
        </View>
      )}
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
    padding: 16,
    paddingTop: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backBtn: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },
  subject: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
    flex: 1,
  },
  problemContainer: {
    backgroundColor: "white",
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  problemText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
  },
  choicesContainer: {
    padding: 16,
    gap: 12,
  },
  choiceBtn: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#ddd",
    alignItems: "center",
  },
  choiceText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  feedback: {
    margin: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  feedbackOk: {
    backgroundColor: "#d4edda",
  },
  feedbackError: {
    backgroundColor: "#f8d7da",
  },
  feedbackText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
});
