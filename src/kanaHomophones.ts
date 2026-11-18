// kanaHomophones.ts — o reconhecedor de voz escreve em kanji o que ouve: dizendo "shi" pode devolver 死, 四, 市…
// Aqui ficam os kanji mais comuns para cada sílaba de hiragana, para aceitar a fala como a sílaba pedida.

const HOMOPHONES: Record<string, string> = {
  あ: "亜阿", い: "以位胃意医井衣", う: "右有雨羽卯", え: "江絵柄", お: "尾男雄緒",
  か: "蚊家科課日", き: "木気黄機奇", く: "九区苦句", け: "毛", こ: "子五古湖小",
  さ: "三左差作咲", し: "死四市紙詩氏志字師", す: "数酢巣州", せ: "世背施瀬", そ: "祖組",
  た: "他多田太打", ち: "血地知智", つ: "津都", て: "手出天", と: "戸十徒",
  な: "名菜", に: "二荷似煮児", ぬ: "沼", ね: "根寝音", の: "野乃",
  は: "歯葉刃派", ひ: "火日非比氷", ふ: "夫不府", へ: "辺平", ほ: "保穂帆補",
  ま: "間真魔馬", み: "見身美実", む: "六無夢", め: "目女芽雌", も: "文藻模",
  や: "八矢屋夜", ゆ: "湯由油有", よ: "夜世代予", ら: "羅良", り: "理里利梨",
  る: "流留瑠", れ: "礼例列冷", ろ: "路露炉", わ: "和輪",
};

/** Se a fala (em kanji) é a sílaba de hiragana pedida, devolve o kana; senão, devolve a própria fala. */
export function kanaHeard(heard: string, kana: string): string {
  const list = HOMOPHONES[kana];
  if (!list) return heard;
  const clean = heard.replace(/[^\p{L}\p{N}]/gu, "");
  return clean.length === 1 && list.includes(clean) ? kana : heard;
}
