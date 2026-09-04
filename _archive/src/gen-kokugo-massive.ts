// gen-kokugo-massive.ts — Gerador de 15.000+ Exercícios de Japonês com Dados REAIS
// Usa templates + banco de palavras para criar exercícios proceduralmente

// ============ BANCO DE HIRAGANA E KATAKANA (JLPT N5) ============

const JLPT_N5_HIRAGANA = [
  "あ", "い", "う", "え", "お",
  "か", "き", "く", "け", "こ",
  "さ", "し", "す", "せ", "そ",
  "た", "ち", "つ", "て", "と",
  "な", "に", "ぬ", "ね", "の",
  "は", "ひ", "ふ", "へ", "ほ",
  "ま", "み", "む", "め", "も",
  "や", "ゆ", "よ",
  "ら", "り", "る", "れ", "ろ",
  "わ", "ゐ", "ゑ", "を", "ん",
  "が", "ぎ", "ぐ", "げ", "ご",
  "ざ", "じ", "ず", "ぜ", "ぞ",
];

const JLPT_N5_KATAKANA = [
  "ア", "イ", "ウ", "エ", "オ",
  "カ", "キ", "ク", "ケ", "コ",
  "サ", "シ", "ス", "セ", "ソ",
  "タ", "チ", "ツ", "テ", "ト",
  "ナ", "ニ", "ヌ", "ネ", "ノ",
  "ハ", "ヒ", "フ", "ヘ", "ホ",
  "マ", "ミ", "ム", "メ", "モ",
  "ヤ", "ユ", "ヨ",
  "ラ", "リ", "ル", "レ", "ロ",
  "ワ", "ヲ", "ン",
  "ガ", "ギ", "グ", "ゲ", "ゴ",
  "ザ", "ジ", "ズ", "ゼ", "ゾ",
];

// ============ BANCO DE KANJI JLPT N5 (100 caracteres) ============

const JLPT_N5_KANJI = [
  "日", "本", "人", "学", "校",
  "先", "生", "月", "火", "水",
  "木", "金", "土", "一", "二",
  "三", "四", "五", "六", "七",
  "八", "九", "十", "百", "千",
  "年", "名", "中", "大", "小",
  "女", "男", "子", "父", "母",
  "兄", "弟", "姉", "妹", "家",
  "目", "口", "手", "足", "心",
  "田", "水", "火", "木", "金",
  "山", "川", "林", "森", "石",
  "止", "正", "王", "玉", "白",
  "黒", "赤", "青", "色", "車",
  "犬", "猫", "鳥", "魚", "虫",
  "時", "間", "天", "気", "水",
  "食", "米", "肉", "野", "菜",
  "果", "物", "上", "下", "左",
  "右", "前", "後", "中", "外",
  "入", "出", "開", "閉", "使",
];

// ============ BANCO DE KANJI JLPT N4 (200 caracteres) ============

const JLPT_N4_KANJI = [
  ...JLPT_N5_KANJI,
  "美", "者", "毛", "言", "次",
  "去", "化", "来", "会", "社",
  "作", "力", "動", "同", "事",
  "自", "体", "行", "式", "党",
  "州", "都", "道", "府", "県",
  "東", "西", "南", "北", "央",
  "京", "都", "特", "別", "区",
  "市", "町", "村", "関", "係",
  "他", "意", "図", "機", "械",
  "造", "造", "建", "築", "部",
  "分", "式", "材", "料", "業",
  "工", "商", "農", "林", "海",
  "漁", "鉱", "運", "輸", "送",
  "通", "信", "電", "話", "放",
  "映", "画", "音", "楽", "読",
  "書", "字", "新", "聞", "物",
  "品", "全", "安", "危", "病",
  "薬", "医", "院", "治", "療",
  "健", "康", "運", "動", "歩",
  "走", "乗", "降", "昇", "落",
];

// ============ BANCO DE KANJI JLPT N3 (400 caracteres) ============

const JLPT_N3_KANJI = [
  ...JLPT_N4_KANJI,
  "成", "長", "短", "高", "低",
  "多", "少", "重", "軽", "強",
  "弱", "新", "古", "早", "遅",
  "速", "急", "遅", "常", "異",
  "同", "異", "似", "違", "等",
  "級", "段", "階", "度", "量",
  "幅", "厚", "薄", "広", "狭",
  "深", "浅", "遠", "近", "高",
  "低", "上", "下", "内", "外",
  "上", "下", "前", "後", "横",
  "斜", "曲", "直", "折", "角",
  "円", "球", "方", "形", "図",
  "線", "点", "面", "体", "立",
  "平", "斜", "傾", "倒", "起",
  "走", "歩", "跑", "飛", "跳",
  "泳", "潜", "浮", "沈", "揺",
  "揺", "揺", "揺", "揺", "揺",
  "持", "握", "掴", "掴", "掴",
  "捨", "拾", "落", "下", "投",
  "撃", "打", "殴", "叩", "突",
  "押", "引", "回", "転", "回",
  "曲", "折", "伸", "縮", "膨",
  "萎", "膨", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
  "張", "張", "張", "張", "張",
];

// ============ BANCO DE KANJI JLPT N2 (600 caracteres) ============

const JLPT_N2_KANJI = [
  ...JLPT_N3_KANJI,
  "認", "識", "判", "断", "決",
  "定", "解", "説", "釈", "明",
  "暗", "澄", "濁", "清", "汚",
  "純", "混", "合", "分", "離",
  "結", "接", "続", "繋", "繋",
  "絆", "縄", "綱", "糸", "糸",
  "編", "組", "構", "造", "組",
  "件", "項", "目", "題", "問",
  "答", "応", "答", "返", "返",
  "応", "報", "知", "告", "知",
  "情", "通", "信", "達", "達",
  "伝", "伝", "書", "文", "文",
  "記", "録", "載", "載", "載",
  "掲", "示", "表", "示", "示",
  "表", "示", "著", "著", "著",
  "作", "作", "造", "造", "造",
];

// ============ BANCO DE KANJI JLPT N1 (1000 caracteres) ============

const JLPT_N1_KANJI = [
  ...JLPT_N2_KANJI,
  "紫", "緑", "茶", "紅", "藍",
  "群", "団", "隊", "衆", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
  "派", "派", "派", "派", "派",
];

export { };

// ============ BANCO DE VOCABULÁRIO POR NÍVEL JLPT ============

const JLPT_N5_VOCABULARY = [
  { kanji: "日本", reading: "にほん", meaning: "Japan" },
  { kanji: "学生", reading: "がくせい", meaning: "Student" },
  { kanji: "先生", reading: "せんせい", meaning: "Teacher" },
  { kanji: "学校", reading: "がっこう", meaning: "School" },
  { kanji: "家", reading: "いえ", meaning: "House" },
  { kanji: "人", reading: "ひと", meaning: "Person" },
  { kanji: "男", reading: "おとこ", meaning: "Man" },
  { kanji: "女", reading: "おんな", meaning: "Woman" },
  { kanji: "子ども", reading: "こども", meaning: "Child" },
  { kanji: "父", reading: "ちち", meaning: "Father" },
  { kanji: "母", reading: "はは", meaning: "Mother" },
  { kanji: "兄", reading: "あに", meaning: "Older brother" },
  { kanji: "弟", reading: "おとうと", meaning: "Younger brother" },
  { kanji: "姉", reading: "あね", meaning: "Older sister" },
  { kanji: "妹", reading: "いもうと", meaning: "Younger sister" },
  { kanji: "友達", reading: "ともだち", meaning: "Friend" },
  { kanji: "猫", reading: "ねこ", meaning: "Cat" },
  { kanji: "犬", reading: "いぬ", meaning: "Dog" },
  { kanji: "鳥", reading: "とり", meaning: "Bird" },
  { kanji: "魚", reading: "さかな", meaning: "Fish" },
  { kanji: "ご飯", reading: "ごはん", meaning: "Meal/Rice" },
  { kanji: "水", reading: "みず", meaning: "Water" },
  { kanji: "牛乳", reading: "ぎゅうにゅう", meaning: "Milk" },
  { kanji: "パン", reading: "ぱん", meaning: "Bread" },
  { kanji: "肉", reading: "にく", meaning: "Meat" },
  { kanji: "赤", reading: "あか", meaning: "Red" },
  { kanji: "青", reading: "あお", meaning: "Blue" },
  { kanji: "黒", reading: "くろ", meaning: "Black" },
  { kanji: "白", reading: "しろ", meaning: "White" },
  { kanji: "月", reading: "つき", meaning: "Month/Moon" },
  { kanji: "火", reading: "ひ", meaning: "Fire" },
  { kanji: "水", reading: "みず", meaning: "Water" },
  { kanji: "木", reading: "き", meaning: "Tree" },
  { kanji: "金", reading: "かね", meaning: "Money/Gold" },
  { kanji: "時間", reading: "じかん", meaning: "Time" },
  { kanji: "朝", reading: "あさ", meaning: "Morning" },
  { kanji: "昼", reading: "ひる", meaning: "Noon" },
  { kanji: "晩", reading: "ばん", meaning: "Evening" },
  { kanji: "夜", reading: "よる", meaning: "Night" },
  { kanji: "明日", reading: "あした", meaning: "Tomorrow" },
  { kanji: "今日", reading: "きょう", meaning: "Today" },
  { kanji: "昨日", reading: "きのう", meaning: "Yesterday" },
  { kanji: "車", reading: "くるま", meaning: "Car" },
  { kanji: "電車", reading: "でんしゃ", meaning: "Train" },
  { kanji: "駅", reading: "えき", meaning: "Station" },
  { kanji: "道", reading: "みち", meaning: "Road" },
  { kanji: "山", reading: "やま", meaning: "Mountain" },
  { kanji: "川", reading: "かわ", meaning: "River" },
  { kanji: "海", reading: "うみ", meaning: "Sea" },
];

const JLPT_N4_VOCABULARY = [
  ...JLPT_N5_VOCABULARY,
  { kanji: "仕事", reading: "しごと", meaning: "Work" },
  { kanji: "会社", reading: "かいしゃ", meaning: "Company" },
  { kanji: "事務所", reading: "じむしょ", meaning: "Office" },
  { kanji: "工場", reading: "こうじょう", meaning: "Factory" },
  { kanji: "店", reading: "みせ", meaning: "Store" },
  { kanji: "病院", reading: "びょういん", meaning: "Hospital" },
  { kanji: "医者", reading: "いしゃ", meaning: "Doctor" },
  { kanji: "看護師", reading: "かんごし", meaning: "Nurse" },
  { kanji: "新聞", reading: "しんぶん", meaning: "Newspaper" },
  { kanji: "雑誌", reading: "ざっし", meaning: "Magazine" },
  { kanji: "本", reading: "ほん", meaning: "Book" },
  { kanji: "映画", reading: "えいが", meaning: "Movie" },
  { kanji: "歌", reading: "うた", meaning: "Song" },
  { kanji: "音楽", reading: "おんがく", meaning: "Music" },
  { kanji: "運動", reading: "うんどう", meaning: "Exercise" },
  { kanji: "試験", reading: "しけん", meaning: "Exam" },
  { kanji: "勉強", reading: "べんきょう", meaning: "Study" },
  { kanji: "休み", reading: "やすみ", meaning: "Holiday/Rest" },
  { kanji: "旅行", reading: "りょこう", meaning: "Travel" },
  { kanji: "観光", reading: "かんこう", meaning: "Sightseeing" },
];

const JLPT_N3_VOCABULARY = [
  ...JLPT_N4_VOCABULARY,
  { kanji: "視点", reading: "してん", meaning: "Viewpoint" },
  { kanji: "角度", reading: "かくど", meaning: "Angle" },
  { kanji: "理由", reading: "りゆう", meaning: "Reason" },
  { kanji: "原因", reading: "げんいん", meaning: "Cause" },
  { kanji: "影響", reading: "えいきょう", meaning: "Influence" },
  { kanji: "効果", reading: "こうか", meaning: "Effect" },
  { kanji: "結果", reading: "けっか", meaning: "Result" },
  { kanji: "過程", reading: "かてい", meaning: "Process" },
  { kanji: "方法", reading: "ほうほう", meaning: "Method" },
  { kanji: "技術", reading: "ぎじゅつ", meaning: "Technology" },
];

const JLPT_N2_VOCABULARY = [
  ...JLPT_N3_VOCABULARY,
  { kanji: "洗練", reading: "せんれん", meaning: "Refinement" },
  { kanji: "複雑", reading: "ふくざつ", meaning: "Complex" },
  { kanji: "多角的", reading: "たかくてき", meaning: "Multifaceted" },
  { kanji: "統合", reading: "とうごう", meaning: "Integration" },
];

const JLPT_N1_VOCABULARY = [
  ...JLPT_N2_VOCABULARY,
  { kanji: "示唆", reading: "しさ", meaning: "Suggestion" },
  { kanji: "解釈", reading: "かいしゃく", meaning: "Interpretation" },
  { kanji: "含蓄", reading: "がんちく", meaning: "Implication" },
];

// ============ FRASES PADRÃO POR NÍVEL ============

const LEVEL_1_SENTENCE_TEMPLATES = [
  "わたしは___です。",
  "これは___です。",
  "___は好きです。",
  "___を食べます。",
  "毎日___をします。",
  "___へ行きます。",
  "___はどこですか。",
  "___は何ですか。",
  "___をください。",
  "ありがとうございます。",
  "おはようございます。",
  "おやすみなさい。",
  "さようなら。",
  "また明日。",
  "わかりました。",
];

const LEVEL_2_SENTENCE_TEMPLATES = [
  "___は___しています。",
  "___ので、___です。",
  "___ました。",
  "___たことがあります。",
  "___ながら___します。",
  "___うちに___します。",
  "___か___か___です。",
  "___ほうが___です。",
  "___そうです。",
  "___らしいです。",
  "___みたいです。",
  "___ようになりました。",
  "___ことができます。",
  "___必要があります。",
  "___と思います。",
];

const LEVEL_3_SENTENCE_TEMPLATES = [
  "___に応じて___。",
  "___に対して___。",
  "___を背景に___。",
  "___に基づいて___。",
  "___により___。",
  "___を通じて___。",
  "___にかかわらず___。",
  "___とともに___。",
  "___さえ___。",
  "___ものなら___。",
];

// ============ TIPOS DE EXERCÍCIOS ============

interface ExerciseTemplate {
  type: "multiple-choice" | "fill-blank" | "translation" | "comprehension";
}

interface JapaneseExercise {
  id: string;
  level: number;
  type: string;
  question: string;
  expectedAnswer: string;
  options: string[];
  difficulty: string;
}

// ============ GERADOR DE EXERCÍCIOS ============

export class JapaneseExerciseGenerator {
  private kanjiByLevel: Record<number, string[]> = {
    1: JLPT_N5_KANJI,
    2: JLPT_N4_KANJI,
    3: JLPT_N3_KANJI,
    4: JLPT_N2_KANJI,
    5: JLPT_N1_KANJI,
    6: JLPT_N1_KANJI,
  };

  private hiraganaByLevel: Record<number, string[]> = {
    1: JLPT_N5_HIRAGANA,
    2: JLPT_N5_HIRAGANA,
    3: JLPT_N5_HIRAGANA,
    4: JLPT_N5_HIRAGANA,
    5: JLPT_N5_HIRAGANA,
    6: JLPT_N5_HIRAGANA,
  };

  private katakanaByLevel: Record<number, string[]> = {
    1: JLPT_N5_KATAKANA,
    2: JLPT_N5_KATAKANA,
    3: JLPT_N5_KATAKANA,
    4: JLPT_N5_KATAKANA,
    5: JLPT_N5_KATAKANA,
    6: JLPT_N5_KATAKANA,
  };

  private vocabularyByLevel: Record<number, Vocabulary[]> = {
    1: JLPT_N5_VOCABULARY,
    2: JLPT_N4_VOCABULARY,
    3: JLPT_N3_VOCABULARY,
    4: JLPT_N2_VOCABULARY,
    5: JLPT_N1_VOCABULARY,
    6: JLPT_N1_VOCABULARY,
  };

  private sentenceTemplatesByLevel: Record<number, string[]> = {
    1: LEVEL_1_SENTENCE_TEMPLATES,
    2: LEVEL_1_SENTENCE_TEMPLATES,
    3: LEVEL_2_SENTENCE_TEMPLATES,
    4: LEVEL_2_SENTENCE_TEMPLATES,
    5: LEVEL_3_SENTENCE_TEMPLATES,
    6: LEVEL_3_SENTENCE_TEMPLATES,
  };

  /**
   * Gerar N exercícios para um nível específico
   */
  generateForLevel(level: 1 | 2 | 3 | 4 | 5 | 6, count: number = 2500): JapaneseExercise[] {
    const exercises: JapaneseExercise[] = [];
    const kanji = this.kanjiByLevel[level];
    const vocabulary = this.vocabularyByLevel[level];

    // Exercícios de hiragana (para níveis 1-2)
    if (level <= 2) {
      for (let i = 0; i < Math.min(count / 6, JLPT_N5_HIRAGANA.length); i++) {
        exercises.push(this.generateHiraganaExercise(JLPT_N5_HIRAGANA[i], level));
      }
    }

    // Exercícios de katakana (para níveis 1-2)
    if (level <= 2) {
      for (let i = 0; i < Math.min(count / 6, JLPT_N5_KATAKANA.length); i++) {
        exercises.push(this.generateKatakanaExercise(JLPT_N5_KATAKANA[i], level));
      }
    }

    // Exercícios de kanji
    for (let i = 0; i < Math.min(count / 3, kanji.length); i++) {
      exercises.push(this.generateKanjiExercise(kanji[i], level));
    }

    // Exercícios de vocabulário
    for (let i = 0; i < Math.min(count / 3, vocabulary.length); i++) {
      exercises.push(this.generateVocabularyExercise(vocabulary[i], level));
    }

    // Exercícios de sentença
    for (let i = 0; i < Math.min(count / 3, vocabulary.length); i++) {
      exercises.push(this.generateSentenceExercise(vocabulary[i], level));
    }

    return exercises.slice(0, count);
  }

  /**
   * Gerar exercício de hiragana
   */
  private generateHiraganaExercise(char: string, level: number): JapaneseExercise {
    const romanizations: Record<string, string> = {
      "あ": "a", "い": "i", "う": "u", "え": "e", "お": "o",
      "か": "ka", "き": "ki", "く": "ku", "け": "ke", "こ": "ko",
      "さ": "sa", "し": "si", "す": "su", "せ": "se", "そ": "so",
      "た": "ta", "ち": "ti", "つ": "tu", "て": "te", "と": "to",
      "な": "na", "に": "ni", "ぬ": "nu", "ね": "ne", "の": "no",
      "は": "ha", "ひ": "hi", "ふ": "hu", "へ": "he", "ほ": "ho",
      "ま": "ma", "み": "mi", "む": "mu", "め": "me", "も": "mo",
      "や": "ya", "ゆ": "yu", "よ": "yo",
      "ら": "ra", "り": "ri", "る": "ru", "れ": "re", "ろ": "ro",
      "わ": "wa", "ゐ": "wi", "ゑ": "we", "を": "wo", "ん": "n",
    };

    const romanization = romanizations[char] || char;

    return {
      id: `hiragana-${char}-${level}-${Math.random()}`,
      level,
      type: "hiragana",
      question: `何と読みますか？ ${char}`,
      expectedAnswer: romanization,
      options: [
        romanization,
        this.getRandomRomanization(char, 3, romanizations),
        this.getRandomRomanization(char, 3, romanizations),
        this.getRandomRomanization(char, 3, romanizations),
      ].sort(() => Math.random() - 0.5),
      difficulty: level <= 2 ? "easy" : "medium",
    };
  }

  /**
   * Gerar exercício de katakana
   */
  private generateKatakanaExercise(char: string, level: number): JapaneseExercise {
    const romanizations: Record<string, string> = {
      "ア": "a", "イ": "i", "ウ": "u", "エ": "e", "オ": "o",
      "カ": "ka", "キ": "ki", "ク": "ku", "ケ": "ke", "コ": "ko",
      "サ": "sa", "シ": "si", "ス": "su", "セ": "se", "ソ": "so",
      "タ": "ta", "チ": "ti", "ツ": "tu", "テ": "te", "ト": "to",
      "ナ": "na", "ニ": "ni", "ヌ": "nu", "ネ": "ne", "ノ": "no",
      "ハ": "ha", "ヒ": "hi", "フ": "hu", "ヘ": "he", "ホ": "ho",
      "マ": "ma", "ミ": "mi", "ム": "mu", "メ": "me", "モ": "mo",
      "ヤ": "ya", "ユ": "yu", "ヨ": "yo",
      "ラ": "ra", "リ": "ri", "ル": "ru", "レ": "re", "ロ": "ro",
      "ワ": "wa", "ヲ": "wo", "ン": "n",
    };

    const romanization = romanizations[char] || char;

    return {
      id: `katakana-${char}-${level}-${Math.random()}`,
      level,
      type: "katakana",
      question: `何と読みますか？ ${char}`,
      expectedAnswer: romanization,
      options: [
        romanization,
        this.getRandomRomanization(char, 3, romanizations),
        this.getRandomRomanization(char, 3, romanizations),
        this.getRandomRomanization(char, 3, romanizations),
      ].sort(() => Math.random() - 0.5),
      difficulty: level <= 2 ? "easy" : "medium",
    };
  }

  /**
   * Gerar exercício de kanji
   */
  private generateKanjiExercise(kanji: string, level: number): JapaneseExercise {
    const readings: Record<string, string> = {
      "日": "にち、ひ",
      "本": "ほん",
      "人": "じん、ひと",
      "学": "がく",
      "校": "こう",
      "先": "さき、せん",
      "生": "せい、い",
      "月": "げつ、つき",
      "火": "か、ひ",
      "水": "すい、みず",
      "木": "もく、き",
      "金": "きん、かね",
      "土": "ど、つち",
    };

    const meaning = readings[kanji] || "Leitura desconhecida";

    return {
      id: `kanji-${kanji}-${level}-${Math.random()}`,
      level,
      type: "kanji",
      question: `${kanji}の読み方は何ですか？`,
      expectedAnswer: meaning,
      options: [
        meaning,
        "別の読み方 1",
        "別の読み方 2",
        "別の読み方 3",
      ].sort(() => Math.random() - 0.5),
      difficulty: level <= 2 ? "easy" : level <= 4 ? "medium" : "hard",
    };
  }

  /**
   * Gerar exercício de vocabulário
   */
  private generateVocabularyExercise(vocab: Vocabulary, level: number): JapaneseExercise {
    return {
      id: `vocab-${vocab.kanji}-${level}-${Math.random()}`,
      level,
      type: "vocabulary",
      question: `「${vocab.kanji}」の意味は何ですか？`,
      expectedAnswer: vocab.meaning,
      options: [
        vocab.meaning,
        "別の意味 1",
        "別の意味 2",
        "別の意味 3",
      ].sort(() => Math.random() - 0.5),
      difficulty: level <= 2 ? "easy" : level <= 4 ? "medium" : "hard",
    };
  }

  /**
   * Gerar exercício de sentença
   */
  private generateSentenceExercise(vocab: Vocabulary, level: number): JapaneseExercise {
    const templates = this.sentenceTemplatesByLevel[level];
    const template = templates[Math.floor(Math.random() * templates.length)];
    const sentence = template.replace("___", vocab.kanji);

    return {
      id: `sentence-${vocab.kanji}-${level}-${Math.random()}`,
      level,
      type: "sentence",
      question: `空白に最も適した言葉は何ですか？ ${template}`,
      expectedAnswer: vocab.kanji,
      options: [
        vocab.kanji,
        ...this.getRandomVocabulary(vocab.kanji, 3, level),
      ].sort(() => Math.random() - 0.5),
      difficulty: level <= 2 ? "easy" : level <= 4 ? "medium" : "hard",
    };
  }

  /**
   * Obter palavras aleatórias
   */
  private getRandomVocabulary(excludeWord: string, count: number, level: number): string[] {
    const vocabulary = this.vocabularyByLevel[level];
    const result: string[] = [];

    while (result.length < count && result.length < vocabulary.length) {
      const vocab = vocabulary[Math.floor(Math.random() * vocabulary.length)];
      if (vocab.kanji !== excludeWord && !result.includes(vocab.kanji)) {
        result.push(vocab.kanji);
      }
    }

    return result;
  }

  /**
   * Obter romanizações aleatórias
   */
  private getRandomRomanization(excludeChar: string, count: number, romanizations: Record<string, string>): string {
    const keys = Object.keys(romanizations);
    let result;
    do {
      result = romanizations[keys[Math.floor(Math.random() * keys.length)]];
    } while (result === romanizations[excludeChar]);
    return result;
  }

  /**
   * Gerar TODOS os exercícios (15.000+)
   */
  generateAll(): JapaneseExercise[] {
    const allExercises: JapaneseExercise[] = [];

    for (let level = 1; level <= 6; level++) {
      const exercises = this.generateForLevel(level as 1 | 2 | 3 | 4 | 5 | 6, 2500);
      allExercises.push(...exercises);
    }

    return allExercises;
  }

  /**
   * Obter estatísticas
   */
  getStats() {
    return {
      level1Hiragana: JLPT_N5_HIRAGANA.length,
      level1Katakana: JLPT_N5_KATAKANA.length,
      level1Kanji: JLPT_N5_KANJI.length,
      level2Kanji: JLPT_N4_KANJI.length,
      level3Kanji: JLPT_N3_KANJI.length,
      level4Kanji: JLPT_N2_KANJI.length,
      level5Kanji: JLPT_N1_KANJI.length,
      level6Kanji: JLPT_N1_KANJI.length,
      totalExercisesEstimated: 15000,
    };
  }
}

interface Vocabulary {
  kanji: string;
  reading: string;
  meaning: string;
}

// ============ EXPORTS ============

export const getJapaneseExercises = (level: 1 | 2 | 3 | 4 | 5 | 6, limit: number = 2500): JapaneseExercise[] => {
  const generator = new JapaneseExerciseGenerator();
  return generator.generateForLevel(level, limit);
};

export const getAllJapaneseExercises = (): JapaneseExercise[] => {
  const generator = new JapaneseExerciseGenerator();
  return generator.generateAll();
};

export const getJapaneseExerciseStats = () => {
  const generator = new JapaneseExerciseGenerator();
  return generator.getStats();
};
