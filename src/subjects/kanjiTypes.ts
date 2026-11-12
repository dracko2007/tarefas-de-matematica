// kanjiTypes.ts — formato dos dados de kanji por série (学年別漢字配当表)

/**
 * Um kanji do 学年別漢字配当表 (os kanji que a escola japonesa ensina em cada série).
 * - on: leituras on'yomi em katakana, separadas por "・" ("" se não houver)
 * - kun: leituras kun'yomi em hiragana, separadas por "・", okurigana depois de "." (ex.: "うえ・あ.げる"); "" se não houver
 * - pt: significado curto em português
 * - ex / exYomi / exPt: palavra comum com o kanji, a leitura dela em hiragana e o significado em português
 */
export type Kanji = readonly [k: string, on: string, kun: string, pt: string, ex: string, exYomi: string, exPt: string];
