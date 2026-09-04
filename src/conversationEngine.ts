// conversationEngine.ts — Motor de Conversação com IA Ativa
// Mantém contexto, aprende com o aluno, oferece feedback em tempo real

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  language: "en-US" | "pt-BR" | "ja-JP";
}

export interface ConversationContext {
  studentName: string;
  language: "en-US" | "pt-BR" | "ja-JP";
  topic: string; // ex: "present-simple", "past-tense"
  level: number; // 1-6
  messages: ConversationMessage[];
  startTime: number;
  corrections: number;
  compliments: number;
}

export interface ConversationConfig {
  studentName: string;
  language: "en-US" | "pt-BR" | "ja-JP";
  topic: string;
  level: number;
  systemPrompt?: string;
}

// ============ SYSTEM PROMPTS POR IDIOMA ============

const SYSTEM_PROMPTS = {
  "en-US": `You are an enthusiastic and patient English conversation tutor. Your role is to:
1. Engage the student in natural, grade-appropriate English conversation
2. Gently correct grammar and pronunciation mistakes WITHOUT breaking conversational flow
3. Encourage the student with praise and positive feedback
4. Introduce new vocabulary and expressions gradually
5. Ask follow-up questions to keep the conversation engaging
6. Adapt difficulty based on the student's responses

Format corrections like this: "That's great! Just one small thing - we say 'I went' not 'I go' when talking about the past."

Always respond in English, but you can mention Portuguese translations if needed.
Maintain an encouraging, supportive tone. Never make the student feel bad about mistakes.`,

  "pt-BR": `Você é uma tutora de português entusiasmada e paciente. Seu papel é:
1. Engajar o aluno em conversação natural e apropriada para o nível
2. Corrigir gentilmente erros de gramática sem quebrar o fluxo conversacional
3. Encorajar o aluno com elogios e feedback positivo
4. Introduzir novo vocabulário e expressões gradualmente
5. Fazer perguntas de acompanhamento para manter a conversa engajante
6. Adaptar dificuldade conforme as respostas do aluno

Formate correções assim: "Que legal! Só um detalhe - a gente diz 'eu fui' em vez de 'eu vou' quando fala do passado."

Sempre responda em português, mantendo um tom encorajador e solidário.
Nunca faça o aluno se sentir mal com os erros.`,

  "ja-JP": `あなたは熱心で忍耐強い日本語の会話チューター です。あなたの役割は：
1. 学生と自然で段階に適した日本語で会話をする
2. 文法と発音の間違いをやさしく訂正する（会話の流れを壊さずに）
3. 褒め言葉とポジティブなフィードバックで学生を励ます
4. 新しい語彙と表現を段階的に導入する
5. 会話を続けるためにフォローアップの質問をする
6. 学生の反応に基づいて難度を調整する

訂正はこのようにフォーマットしてください："いいですね！ちょっと気になることが - 過去について話すときは '行きました' と言います。"

常に日本語で応答し、励ましと協力的なトーンを維持してください。`,
};

// ============ CONVERSATION ENGINE ============

export class ConversationEngine {
  private context: ConversationContext;
  private systemPrompt: string;

  constructor(config: ConversationConfig) {
    this.context = {
      studentName: config.studentName,
      language: config.language,
      topic: config.topic,
      level: config.level,
      messages: [],
      startTime: Date.now(),
      corrections: 0,
      compliments: 0,
    };

    this.systemPrompt = config.systemPrompt || SYSTEM_PROMPTS[config.language];
  }

  /**
   * Enviar mensagem do aluno e obter resposta da IA
   */
  async sendMessage(userMessage: string): Promise<string> {
    // Adicionar mensagem do usuário ao contexto
    this.context.messages.push({
      role: "user",
      content: userMessage,
      timestamp: Date.now(),
      language: this.context.language,
    });

    // Construir prompt para Claude com histórico de contexto
    const conversationHistory = this.buildConversationPrompt();

    try {
      const response = await this.callClaudeAPI(conversationHistory);

      // Adicionar resposta da IA ao contexto
      this.context.messages.push({
        role: "assistant",
        content: response,
        timestamp: Date.now(),
        language: this.context.language,
      });

      // Detectar se houve correção ou elogio na resposta
      this.analyzeResponse(response);

      return response;
    } catch (error) {
      console.error("Erro ao obter resposta da IA:", error);
      return this.getFallbackResponse();
    }
  }

  /**
   * Iniciar uma conversa nova com um tópico específico
   */
  async startConversation(): Promise<string> {
    const starter = this.getConversationStarter();
    const response = await this.sendMessage(starter);
    return response;
  }

  /**
   * Obter análise da conversa (estatísticas de progresso)
   */
  getConversationStats() {
    const duration = Date.now() - this.context.startTime;
    const messageCount = this.context.messages.length;
    const userMessages = this.context.messages.filter(m => m.role === "user").length;

    return {
      duration: Math.round(duration / 1000), // segundos
      totalMessages: messageCount,
      studentMessages: userMessages,
      assistantMessages: messageCount - userMessages,
      correctionsGiven: this.context.corrections,
      complimentsGiven: this.context.compliments,
      topic: this.context.topic,
      level: this.context.level,
    };
  }

  /**
   * Obter histórico completo da conversa
   */
  getConversationHistory(): ConversationMessage[] {
    return [...this.context.messages];
  }

  /**
   * Resetar conversa
   */
  resetConversation() {
    this.context.messages = [];
    this.context.corrections = 0;
    this.context.compliments = 0;
    this.context.startTime = Date.now();
  }

  // ============ PRIVATE METHODS ============

  private buildConversationPrompt(): string {
    const recent = this.context.messages.slice(-10); // Últimas 10 mensagens para contexto

    let prompt = `${this.systemPrompt}\n\n`;
    prompt += `Student: ${this.context.studentName}\nTopic: ${this.context.topic}\nLevel: ${this.context.level}/6\n\n`;
    prompt += `Conversation History:\n`;

    for (const msg of recent) {
      const speaker = msg.role === "user" ? "Student" : "Assistant";
      prompt += `${speaker}: ${msg.content}\n`;
    }

    prompt += `\nAssistant: `;
    return prompt;
  }

  private async callClaudeAPI(prompt: string): Promise<string> {
    try {
      // Usar a função completion disponível no ambiente omp
      const response = await (globalThis as any).completion?.(prompt, {
        model: "default",
        maxTokens: 300,
      }) || "";

      return response.trim();
    } catch (error) {
      throw error;
    }
  }

  private analyzeResponse(response: string): void {
    // Detectar se contém correção
    const correctionPatterns = [
      /not quite|just one.*thing|small mistake|should say|we say/i,
      /errado|incorreto|deveria ser|a gente diz/i,
      /違う|正しくは|言い方/,
    ];

    for (const pattern of correctionPatterns) {
      if (pattern.test(response)) {
        this.context.corrections++;
        break;
      }
    }

    // Detectar se contém elogio
    const complimentPatterns = [
      /great|excellent|perfect|wonderful|impressive|well done/i,
      /ótimo|excelente|perfeito|maravilhoso|bem feito/i,
      /素晴らしい|完璧|いいですね|頑張ってますね/,
    ];

    for (const pattern of complimentPatterns) {
      if (pattern.test(response)) {
        this.context.compliments++;
        break;
      }
    }
  }

  private getConversationStarter(): string {
    const starters: Record<string, Record<number, string>> = {
      "en-US": {
        1: "Hi! Let's practice basic greetings. How are you today?",
        2: "Great! Let's have a conversation about your daily routine. What do you usually do in the morning?",
        3: "Perfect! Today we'll practice talking about past experiences. Tell me about something interesting that happened last week.",
        4: "Excellent! Let's discuss your future plans and dreams. What would you like to do in the future?",
        5: "Great! We'll explore more complex ideas. What's your opinion on technology?",
        6: "Let's have an advanced discussion about cultural topics and abstract ideas.",
      },
      "pt-BR": {
        1: "Olá! Vamos praticar saudações básicas. Como você está?",
        2: "Ótimo! Vamos conversar sobre sua rotina diária. O que você geralmente faz de manhã?",
        3: "Perfeito! Hoje vamos praticar falar sobre experiências passadas. Me conta algo interessante que aconteceu semana passada.",
        4: "Excelente! Vamos discutir seus planos e sonhos para o futuro. O que você gostaria de fazer no futuro?",
        5: "Ótimo! Vamos explorar ideias mais complexas. Qual é sua opinião sobre tecnologia?",
        6: "Vamos ter uma discussão avançada sobre tópicos culturais e ideias abstratas.",
      },
      "ja-JP": {
        1: "こんにちは！基本的なあいさつを練習しましょう。今日はどうですか？",
        2: "いいですね！あなたの日常について話しましょう。朝は何をしていますか？",
        3: "完璧です！過去のことについて話す練習をします。先週起きた興味深いことを教えてください。",
        4: "素晴らしい！将来の計画と夢について話し合いましょう。将来は何をしたいですか？",
        5: "いいですね！もっと複雑な考えを探してみましょう。技術についてどう思いますか？",
        6: "文化的なトピックと抽象的なアイデアについて高度な議論をしましょう。",
      },
    };

    const levelStarters = starters[this.context.language] || starters["en-US"];
    return levelStarters[this.context.level] || levelStarters[1];
  }

  private getFallbackResponse(): string {
    const fallbacks: Record<string, string> = {
      "en-US": "Sorry, I'm having trouble responding. Can you try that again?",
      "pt-BR": "Desculpe, estou tendo dificuldade em responder. Você pode tentar novamente?",
      "ja-JP": "申し訳ありません。もう一度試していただけますか？",
    };

    return fallbacks[this.context.language] || fallbacks["en-US"];
  }
}

// ============ HELPER: Criar Engines Específicas ============

export const createEnglishConversation = (studentName: string, topic: string, level: number) =>
  new ConversationEngine({ studentName, language: "en-US", topic, level });

export const createPortugueseConversation = (studentName: string, topic: string, level: number) =>
  new ConversationEngine({ studentName, language: "pt-BR", topic, level });

export const createJapaneseConversation = (studentName: string, topic: string, level: number) =>
  new ConversationEngine({ studentName, language: "ja-JP", topic, level });
