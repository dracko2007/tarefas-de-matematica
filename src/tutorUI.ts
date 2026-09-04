// tutorUI.ts — Interface UI para o IA Tutor

import { generatePersonalizedTutoring, type StudentContext } from "./aiTutor";

export interface TutorPanel {
  element: HTMLElement;
  show: () => void;
  hide: () => void;
  setStudent: (ctx: StudentContext) => void;
  setProblem: (problem: string) => void;
  setAnswer: (answer: string, isCorrect: boolean) => void;
}

export function createTutorPanel(): TutorPanel {
  const container = document.createElement("div");
  container.id = "tutor-panel";
  container.innerHTML = `
    <div class="tutor-header">
      <h2>🤖 Tutor IA</h2>
      <button class="tutor-close">&times;</button>
    </div>
    <div class="tutor-content">
      <div class="tutor-explanation"></div>
      <ul class="tutor-hints"></ul>
      <div class="tutor-next-step"></div>
    </div>
    <style>
      #tutor-panel {
        position: fixed; bottom: 20px; right: 20px;
        width: 320px; max-height: 500px;
        background: white; border-radius: 12px;
        box-shadow: 0 8px 24px rgba(0,0,0,0.15);
        z-index: 9999;
        display: none;
        flex-direction: column;
        overflow: auto;
      }
      #tutor-panel.visible { display: flex; }
      .tutor-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 16px;
        border-bottom: 1px solid #eee;
      }
      .tutor-header h2 { margin: 0; font-size: 18px; }
      .tutor-close {
        background: none; border: none;
        font-size: 24px; cursor: pointer;
        opacity: 0.6;
      }
      .tutor-close:hover { opacity: 1; }
      .tutor-content {
        padding: 16px;
        flex: 1;
        overflow-y: auto;
        font-size: 14px;
      }
      .tutor-explanation {
        margin-bottom: 12px;
        line-height: 1.5;
        color: #333;
      }
      .tutor-hints {
        list-style: none;
        padding: 0;
        margin: 12px 0;
      }
      .tutor-hints li {
        padding: 8px;
        margin: 4px 0;
        background: #f0f7ff;
        border-left: 3px solid #667eea;
        border-radius: 4px;
      }
      .tutor-next-step {
        margin-top: 12px;
        padding: 12px;
        background: #f0f7ff;
        border-radius: 8px;
        color: #667eea;
        font-weight: 500;
      }
    </style>
  `;

  let currentContext: StudentContext | null = null;
  let currentProblem: string = "";
  let currentAnswer: string = "";
  let currentIsCorrect: boolean = false;

  const closeBtn = container.querySelector(".tutor-close") as HTMLButtonElement;
  closeBtn.addEventListener("click", () => hide());

  async function updateTutoring() {
    if (!currentContext || !currentProblem || !currentAnswer) return;

    const content = container.querySelector(".tutor-content") as HTMLElement;
    content.innerHTML = '<div style="text-align:center; color: #999;">Carregando...</div>';

    try {
      const result = await generatePersonalizedTutoring(
        currentContext,
        currentProblem,
        currentAnswer,
        currentIsCorrect
      );

      const explanation = container.querySelector(".tutor-explanation") as HTMLElement;
      explanation.textContent = result.explanation;

      const hints = container.querySelector(".tutor-hints") as HTMLUListElement;
      hints.innerHTML = result.hints.map(h => `<li>${escapeHtml(h)}</li>`).join("");

      const nextStep = container.querySelector(".tutor-next-step") as HTMLElement;
      nextStep.textContent = `👉 ${result.nextStep}`;
    } catch (e) {
      content.innerHTML = '<div style="color: #c33;">Erro ao carregar tutoria</div>';
      console.error("Tutor error:", e);
    }
  }

  return {
    element: container,
    show() {
      container.classList.add("visible");
      updateTutoring();
    },
    hide() {
      container.classList.remove("visible");
    },
    setStudent(ctx: StudentContext) {
      currentContext = ctx;
    },
    setProblem(problem: string) {
      currentProblem = problem;
    },
    setAnswer(answer: string, isCorrect: boolean) {
      currentAnswer = answer;
      currentIsCorrect = isCorrect;
    },
  };
}

function escapeHtml(text: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return text.replace(/[&<>"']/g, (c) => map[c]);
}

export let tutorPanel: TutorPanel | null = null;

export function initTutorUI() {
  if (tutorPanel) return;
  tutorPanel = createTutorPanel();
  document.body.appendChild(tutorPanel.element);
}

export function showTutorForProblem(
  studentName: string,
  subject: string,
  level: number,
  problem: string,
  answer: string,
  isCorrect: boolean
) {
  initTutorUI();
  tutorPanel?.setStudent({
    name: studentName,
    subject: subject as any,
    currentLevel: level,
    errorHistory: [],
    learningStyle: "verbal",
  });
  tutorPanel?.setProblem(problem);
  tutorPanel?.setAnswer(answer, isCorrect);
  tutorPanel?.show();
}
