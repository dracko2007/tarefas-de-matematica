// studentStore.ts — Zustand store para gerenciar estado do aluno

import { create } from "zustand";

export interface Student {
  id: string;
  name: string;
  age?: number;
  color?: string;
}

export interface StudentState {
  student: Student | null;
  xp: number;
  streak: number;
  lastLoginDate: string;

  // Ações
  setStudent: (student: Student) => void;
  addXp: (amount: number) => void;
  incrementStreak: () => void;
  resetStreak: () => void;
  fetchProgress: () => Promise<void>;
  loadStudent: () => Promise<void>;
  logout: () => void;
}

const API_BASE = "http://127.0.0.1:9000";

export const useStudentStore = create<StudentState>((set) => ({
  student: null,
  xp: 0,
  streak: 0,
  lastLoginDate: new Date().toISOString().split("T")[0],

  setStudent: (student) => set({ student }),

  addXp: (amount) =>
    set((state) => ({
      xp: state.xp + amount,
    })),

  incrementStreak: () =>
    set((state) => ({
      streak: state.streak + 1,
    })),

  resetStreak: () => set({ streak: 0 }),

  fetchProgress: async () => {
    try {
      const { student } = useStudentStore.getState();
      if (!student) return;

      const res = await fetch(`${API_BASE}/api/progress/${student.id}`);
      if (!res.ok) throw new Error("Erro ao buscar progresso");

      const data = await res.json();
      set({
        xp: data.xp || 0,
        streak: data.day?.currentStreak || 0,
      });
    } catch (e) {
      console.error("Erro ao carregar progresso:", e);
    }
  },

  loadStudent: async () => {
    try {
      // Simular carregamento do aluno
      // Em produção, isso viria de AsyncStorage + API
      const mockStudent: Student = {
        id: "student_123",
        name: "Aluno Teste",
        age: 8,
        color: "#667eea",
      };
      set({ student: mockStudent });
    } catch (e) {
      console.error("Erro ao carregar aluno:", e);
    }
  },

  logout: () => {
    set({
      student: null,
      xp: 0,
      streak: 0,
    });
  },
}));
