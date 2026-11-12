# MELHORIAS — Estudos Shougakkou (tarefas-de-matematica)

Análise feita em 2026-11-12 sobre o commit `fb01d55` (branch `master`), lendo o código e
rodando o site publicado (https://tarefas-de-matematica.vercel.app) e uma cópia do servidor
local num Chromium headless. Este arquivo é a lista de trabalho para quem for implementar.
Cada item diz **o que está errado, onde, como corrigir e como saber que ficou pronto**.

Marcação das evidências: **[testado]** = reproduzido rodando o app; **[código]** = lido no código.

> ⚠️ Não faça commit deste arquivo antes de concluir o item P0-1: hoje tudo que está na raiz
> do repositório é servido publicamente pela Vercel.

## Como trabalhar neste projeto

- Fonte: `src/app.ts` (4.214 linhas: motor + todas as telas), `src/gen.ts` (matérias, fases, voz),
  `src/core.ts` (tipos, gerador de questões), `src/subjects/*` (conteúdo), `src/professor*.ts` +
  `src/bank*.ts` (Professor Virtual), `server.js` (servidor local opcional: voz, IA, backup).
- Build: `npm run build` (esbuild → `app.js`). Testes: `npm test` (80 testes, todos passam).
- Deploy: `git push origin master` publica na Vercel (projeto `tarefas-de-matematica`).
- Regras: nunca commitar `data/` nem `.env`; rodar `npm test` e `npm run build` antes de cada
  commit; um item por commit; para parar um servidor de teste, matar pelo PID (nunca
  `pkill -f "node server.js"`, que derruba o servidor da família). Rodar `server.js` na pasta real
  apaga áudios de voz com mais de 30 dias em `data/tts` na partida: para testar, use uma cópia.

### O que já foi conferido e não precisa de correção

- As 15.033 questões das 5 matérias (3 níveis): resposta sempre entre as alternativas, sem
  alternativa repetida, sem texto quebrado (`undefined`, `NaN`), toda fase com aula e explicação.
- Contas escritas nos enunciados e nas explicações de Matemática: nenhuma errada na verificação automática
  (igualdades com números inteiros; frações e decimais foram conferidos só por amostragem).
- Os 1.026 kanji: série, leituras on/kun e formato conferidos contra o KANJIDIC2 (0 divergências);
  palavras de exemplo conferidas contra o JMdict (1.004 batem; as 22 restantes são frases simples,
  revisadas à mão). Significados em português: os 231 que mais diferem do dicionário foram lidos um a um
  (são sinônimos, nenhum erro); os demais batem com o dicionário.
- `ext()` (números por extenso) segue as regras do "e" corretamente.
- Layout: sem estouro horizontal de 360 px a 1366 px; nenhuma exceção de JavaScript nos fluxos testados.
- Carga inicial: home visível em 1,1 s (2,1 s com CPU 6× mais lenta). Dividir o bundle não é prioridade.

---

## P0 — Corrigir primeiro (o site publicado está com defeito)

### P0-1. Arquivos internos e nomes das crianças estão públicos [testado]
- **Fato:** `vercel.json` usa `outputDirectory: "."`. Respondem 200 em produção: `/restore-data.html` e
  `/SETUP_COMPLETO.md` (ambos citam nome e idade das crianças), `/check-browser-storage.html`,
  `/verify-exercises.html`, todos os `*.md`, `/src/*`, `/.gitignore`, `/.vercelignore`, `/vercel.json`.
  Não há `robots.txt` nem `noindex`.
- **Fazer:** publicar só uma pasta de saída. Script `build:site` que gera `dist-site/` contendo apenas
  `index.html, app.js, styles.css, sw.js, manifest.json, icon.svg, icon-192.png, icon-512.png,
  icon-maskable-512.png, mario-world.html, three.module.min.js`; em `vercel.json`:
  `buildCommand: "npm run build:site"`, `outputDirectory: "dist-site"`. Adicionar `robots.txt`
  (`Disallow: /`) e `<meta name="robots" content="noindex">`. Trocar os nomes reais por genéricos em
  `server.js:203-210` (`DEFAULT_STUDENTS`), `restore-data.html`, `check-browser-storage.html`,
  `SETUP_COMPLETO.md`. `verify-exercises.html` é um relatório antigo (cita arquivos que não existem mais): apagar.
- **Pronto quando:** `curl -I` nesses caminhos retorna 404 e `git grep -i` pelos nomes não acha nada.

### P0-2. Botão "Mundo Mario" dá 404 em produção [testado]
- **Fato:** `index.html:80` abre `mario-world.html`, mas ele e `three.module.min.js` foram postos em
  `.gitignore` e `.vercelignore` no deploy anterior (erro: tratados como "jogo separado"). O jogo faz parte
  do app e usa o mesmo progresso (`shougaku_prog_*`). Servido localmente, carrega sem erros.
- **Fazer:** tirar as duas linhas de `.gitignore` e `.vercelignore`; `git add` dos dois arquivos; incluir na
  pasta de saída e na lista de cache do `sw.js`; em `mario-world.html:417` usar a regra de backend do P0-4.
  O título usa a marca "Super Mario 64": num site público convém renomear (ex.: "Mundo Aventura").
- **Pronto quando:** `/mario-world.html` responde 200 e o jogo abre pelo botão da home.

### P0-3. O app publicado não tem voz nenhuma [testado]
- **Fato:** `speak()` em `src/gen.ts:65-127` só usa `http://127.0.0.1:9000/api/tts` e, por decisão escrita no
  código, **não tem fallback**. No site, 58 requisições de voz falharam num fluxo curto e
  `speechSynthesis.speak` foi chamado 0 vezes. Enunciados, aulas, "Ouvir a tabuada", inglês e japonês ficam
  mudos em qualquer aparelho que não seja o PC com o servidor ligado.
- **Fazer:** cadeia de provedores em `speak()`: (1) servidor local, só se disponível (P0-4);
  (2) `window.speechSynthesis` com voz do idioma pedido (`pt-BR`, `en-US`, `ja-JP`), reaproveitando a
  classe `TextToSpeech` de `src/speechModule.ts:135`. Manter `speechSegments` (pausas) e o `speakToken`
  (fala nova cancela a anterior). Carregar vozes com `voiceschanged`. No iOS o áudio só toca se for
  "destravado" num toque: usar um único elemento de áudio (ou o `AudioContext` já criado em `warmUpAudio`)
  em vez de `new Audio()` a cada trecho (`gen.ts:96-107`). Sem voz para o idioma: aviso discreto, uma vez.
- **Pronto quando:** no site, o enunciado e "🔊 Ouvir a tabuada" tocam em Android/Chrome e iPhone/Safari.

### P0-4. Chamadas ao servidor local espalhadas (falham no site) [testado]
- **Fato:** `API_BASE = "http://127.0.0.1:9000"` fixo em `src/gen.ts:10`, `src/aiTutor.ts:18`, `src/sync.ts:25`
  e `mario-world.html:417`. No site há erro de conexão na carga (`/api/students`, `/api/progress/:id`), a cada
  `save()` (toda resposta) e a cada fala. Em versões recentes do Chrome, um site público acessando
  `127.0.0.1` pode abrir o pedido de permissão "dispositivos na rede local".
- **Fazer:** módulo único `src/backend.ts`. O backend só é tentado quando `location.hostname` é `localhost`
  ou `127.0.0.1` (ou há uma URL configurada); sonda `/api/health` com timeout de 800 ms na partida e guarda
  `backendAvailable`; toda chamada (`students`, `progress`, `tts`, `chat`, `professor/*`) passa por ele e
  vira no-op quando indisponível. Esconder "Converse Comigo" sem backend (hoje mostra "rode npm run server").
- **Pronto quando:** no site, nenhuma requisição a `127.0.0.1` aparece no console/rede.

### P0-5. "Tutor IA" escondido na tela, mas chamado a cada resposta [código + testado]
- **Fato:** `src/app.ts:1822-1836` chama `showTutorForProblem` em toda resposta usando campos que não existem
  (`q.problem`, `q.question`, `q.a`, `q.b`, `L.phase.subjectId`): o texto enviado é lixo ("undefinedadd").
  Com o servidor local e a chave configurados, isso é uma chamada ao Gemini por resposta (50+ por fase),
  enviando o nome do aluno. A rota `/api/tutor` (`server.js:1285`) não tem limite de taxa (30 chamadas
  seguidas, nenhuma recusada). O painel é só escondido por um remendo em `index.html:16-19` e
  `index.html:550-570` (`window.Vn`, nome minificado de um bundle antigo, sem efeito hoje).
- **Fazer:** remover a chamada, `initTutorUI()` (`app.ts:4208`), os imports, o remendo do `index.html`,
  `src/tutorUI.ts` (tem bug: `hide` indefinido na linha 93) e `src/aiTutor.ts`; remover a rota `/api/tutor`.
  Ajustar os testes que importam `aiTutor`.

### P0-6. Modo Foco com Câmera ligado por padrão e bloqueando a lição [testado]
- **Fato:** `app.ts:3924` liga por padrão; toda lição chama `getUserMedia`. Sem rosto detectado, o overlay
  "Olhos na Tela!" cobre a tela e impede tocar nas alternativas. A detecção é por cor de pele
  (`app.ts:4057-4130`): falha com pouca luz, tablet deitado na mesa e tons de pele diferentes.
- **Fazer:** desligado por padrão; só o Painel Pai&Mãe (com PIN) liga; nunca bloquear a lição: trocar o
  overlay por um aviso pequeno; explicar numa frase que nada é gravado nem enviado.
- **Pronto quando:** perfil novo inicia a lição sem pedido de câmera.

### P0-7. PWA: tela vazia offline após a 1ª visita; no servidor local o SW nem instala [testado]
- **Fato 1:** `sw.js` pré-cacheia `./app.js`, mas `index.html:549` pede `app.js?v=20261002-pausas-v25` e
  `caches.match` (`sw.js:51`) não ignora a query. Com os mesmos cabeçalhos de cache da Vercel: 1 visita,
  rede cortada, recarrega → HTML e CSS aparecem, `app.js` falha, tela sem conteúdo. Só funciona depois de
  uma 2ª visita online.
- **Fato 2:** `server.js:369-382` (lista de arquivos servidos) não tem `icon-maskable-512.png`; o
  `cache.addAll` (`sw.js:17`) falha por inteiro: 0 service workers registrados e cache vazio no modo servidor local.
- **Fazer:** tirar o `?v=` do `index.html`; gerar no build a lista de pré-cache e o `CACHE_NAME` (hash do
  conteúdo); `caches.match(req, { ignoreSearch: true })`; incluir o ícone maskable (e os arquivos do Mario)
  na lista do `server.js`; estratégia stale-while-revalidate com aviso "nova versão disponível".
- **Pronto quando:** teste automatizado: 1 visita, corta a rede, recarrega → 6 cartões de série na tela,
  tanto no site quanto no servidor local.

### P0-8. Controle dos pais é contornável [testado]
- **Fato:** "Esqueceu o PIN?" (`app.ts:3374` → `forcePinSetup`, `app.ts:3332`) deixa qualquer pessoa definir
  um PIN novo e entrar no painel. Sem PIN criado, clicar no cartão Pai&Mãe em "Gerenciar perfis" entra direto
  (`app.ts:3504`). "Gerenciar perfis" (excluir perfil, mudar nascimento) não pede PIN. "Buscar no YouTube"
  (`app.ts:926-929`) abre o YouTube inteiro em nova aba, fora da lista liberada pelos pais.
- **Fazer:** redefinir PIN só com resposta de recuperação criada junto com o PIN (ou apagando os dados, com
  confirmação forte); exigir criação do PIN no 1º acesso ao painel; PIN para excluir/editar perfis; remover a
  busca livre do YouTube; usar `youtube-nocookie.com` no player.

---

## P1 — Conteúdo e regras (o que a criança sente como "exercício errado")

### P1-1. Fases de contas fora da série (principal problema da Matemática) [testado]
- **Fato:** `MATH_LADDER` (`src/subjects/matematica.ts:142-185`) define a quantidade de dígitos sem relação
  com a série. Exemplos gerados pelo app no Nível 1:
  | Série | Fase | Exemplo real |
  |---|---|---|
  | 1º | Nível 3–5 "+ e − (2 dígitos)" | `98 + ⬜ = 184` |
  | 2º | Nível 2 "+ e − grandes" | `⬜ + 96.645 = 187.805` |
  | 2º | Nível 3 "misturados" | `64.870 × ⬜ = 583.830`, `55.680 ÷ 8` |
  | 2º | Nível 5 | `7.863.763 × ⬜ = 487.553.306` |
  | 3º | Nível 5 | `⬜ × 869 = 5.543.738.574` |
  | 6º | Nível 5 | `⬜ × 966 = 3.910.908.960` |
  - Nível 2 (Desafio): os modos de × e ÷ (`matematica.ts:427-453`) ignoram `st.ops`. O 1º ano recebe
    `8 × ⬜ = 96` em fases chamadas "+ e −" (15 de 50 questões com ×, 10 com ÷).
  - Nível 3 (Mestre): o gerador (`matematica.ts:297-381`) é o mesmo para todas as séries e fases: equação
    `4x + 6 = 54`, desconto em porcentagem, potência e troco, inclusive no 1º ano.
  - Nível 1: 60% das questões são "número escondido" (`varType >= 0.4`, `matematica.ts:458`), já na 1ª fase
    de contas do 1º ano (38 de 50).
  - A fase "Nível 1：+ e −（1 dígito）" do 1º ano só tem adição (`ops: ["add"]`), apesar do nome.
- **Fazer:** recalibrar por série. Proposta (referência: currículo japonês de 算数; confirmar com os pais):
  | Série | + e − | × | ÷ |
  |---|---|---|---|
  | 1º | até 10; depois até 20 com reagrupamento; dezenas exatas | — | — |
  | 2º | 2 dígitos; 3 dígitos simples | tabuada 1–9 | — |
  | 3º | 3–4 dígitos | 2–3 díg × 1 díg; 2 díg × 2 díg | pela tabuada, com resto; 2 díg ÷ 1 díg |
  | 4º | números grandes; decimais simples | 3 díg × 2 díg | 2–3 díg ÷ 1–2 díg; ordem das operações |
  | 5º | decimais; frações de denominadores diferentes | com decimais | com decimais; média; porcentagem |
  | 6º | frações | frações | frações; razão; expressões com letras |
  Níveis 2 e 3 usam só as operações e faixas da própria série (mais passos, problemas escritos, número
  escondido), nunca matéria de séries acima. Número escondido ≤ 30% no Nível 1 do 1º e 2º ano.
  O Professor Virtual já tem limites por série (`numberCap` em `src/professorRules.js`): reaproveitar.
- **Pronto quando:** teste novo verifica, por série/fase/nível, operações permitidas e maior número do enunciado.

### P1-2. Tabuada "escondida" e trancada [testado]
- **Fato:** o botão ✖️ Tabuada funciona, mas fica a ~1.860 px de rolagem na home do celular. No mapa do
  2º ano a "Tabuada do 2" é a fase 7, trancada atrás de 6 fases de 50 questões (300 questões, incluindo
  "+ e − de 5 dígitos"). Não existe tabuada no 1º ano. O seletor mostra 1–10; o 4º ano ensina 11 e 12.
- **Fazer:** com a matéria Matemática selecionada, mostrar a Tabuada no topo da home; no 2º ano, colocar a
  tabuada logo após "+ e − (2 dígitos)"; não depender das fases de números grandes para abrir; incluir 11 e
  12 no seletor. Decidir com os pais se o 1º ano ganha pré-tabuada (contar de 2 em 2, 5 em 5, 10 em 10).

### P1-3. Fases longas, punitivas e sempre iguais [código + testado]
- **Fato:**
  - Matemática: 50 questões por fase (`gen.ts:138`) com 5 vidas (`app.ts:1376`). Cinco erros encerram a fase
    com 0 estrelas (`app.ts:1881`): é preciso ≥ 90% de acerto só para terminar. 3 estrelas exigem **zero**
    erros (`app.ts:1935`) e o nível seguinte só abre com 3 estrelas em **todas** as fases da série.
  - A trilha é uma fila única: no 1º ano há 10 fases de números (~450 questões) antes da primeira fase de soma.
  - Repetir a fase traz as mesmas questões na mesma ordem: a fila não é embaralhada (`app.ts:1375`) e a
    semente é o id da fase (`core.ts:287-290`).
  - O id da questão é `${topic.id}:${n}` (`core.ts:316`), igual nos 3 níveis (7.590 ids repetidos):
    `findProblemById` (`app.ts:459`) devolve a questão do Nível 1 para um erro cometido no Nível 2 ou 3.
  - Questões do Professor Virtual (`professor-…-Date.now()`) entram em `P.missed`, nunca são encontradas nem
    removidas, e ocupam as 4 vagas de revisão do Treino Inteligente (`app.ts:475`).
  - Procurar um id inexistente gera o banco inteiro: abrir o Treino Inteligente trava 0,5 s no PC e 2–3 s com
    CPU de celular (medido com CPU 4× e 6× mais lenta). Abrir o mapa de uma série gera ~1.000 questões:
    0,6–0,9 s nas mesmas condições (`ensureProblems` em `app.ts:1038`).
- **Fazer:** fases de 10–20 questões no 1º e 2º ano (configurável por série); vidas proporcionais ao tamanho
  (ou só no modo desafio); estrelas por percentual (ex.: 3★ ≥ 95%, 2★ ≥ 85%, 1★ concluiu); liberar o nível
  seguinte com média de estrelas, não perfeição; trilhas paralelas (números / contas / tabuada) e um teste de
  nivelamento para pular o que a criança já sabe; embaralhar ordem e alternativas a cada tentativa e variar a
  semente nos geradores numéricos; id = `${phase.id}:${n}` com migração de `P.missed`; não guardar em `missed`
  ids efêmeros; índice id→questão por tópico; no mapa, não gerar questões só para mostrar a contagem.

### P1-4. Nas matérias de texto, "níveis" são capítulos trancados [testado]
- **Fato:** em Kokugo, Português, Inglês e Português Avançado os níveis 1/2/3 não são dificuldade: são
  partes consecutivas do conteúdo. Ex.: Kokugo 1º ano — N1 hiragana; N2 dakuten e kanji 1–40; N3 partículas e
  kanji 41–80. Como o nível seguinte exige 3 estrelas (zero erros) em todas as fases, dois terços do
  conteúdo da série ficam invisíveis. Os rótulos "Desafio (+50% XP)" e "Mestre (2x XP)" não descrevem o
  conteúdo, e o cartão da série mostra só as fases do nível atual ("0/5" quando a série tem 16).
- **Fazer:** nessas matérias, mostrar todas as fases da série numa trilha única ("Parte 1/2/3") com o
  desbloqueio normal (fase anterior com ≥ 1 estrela) e XP igual; manter "nível de dificuldade" só onde ele
  existe (Matemática). Várias fases de leitura têm só 8–9 questões enquanto a tela promete 20: mostrar o
  número real antes de gerar, ou ampliar os bancos.

### P1-5. Professor Virtual repete a mesma questão [testado]
- **Fato:** no site, uma sessão de 12 questões de "1º ano · Formas geométricas" teve 4 distintas; uma apareceu
  6 vezes seguidas. Gerando sessões de 20 para as 144 combinações série/tópico/nível, 43 têm questão
  repetida (24 das 72 do 1º ao 6º ano). Causas:
  1. `generateBankExercises` completa o lote com cópias do mesmo exemplo (`src/professorBank.ts:81-83`).
  2. `validateExercise` reprova exercícios corretos (`src/professorRules.js:819-822` e `889-990`):
     `RE_VAR_OP`/`RE_EQ_VAR` tratam unidade seguida de "=" como álgebra ("1 L = 1000 mL", "3 m = 300 cm") e
     `RE_POWER` barra "a² + b²". Resultado: 100% reprovado em 5º Volume N3 e 9º Pitágoras N1/N2; ~50% em
     2º Comprimento N3. O limite numérico barra "30" (minutos) no 1º Horas N2 (100% reprovado) e "360" graus
     no 4º Ângulos N1.
  3. Geradores com 2 a 7 variações: g1t2, g2t3, g3t2 N1, g4t1, g5t1, g5t2 N1, g6t2, g8t3 N1, g12t3.
- **Fazer:** corrigir as regex (ignorar letras de unidade após número; liberar a fórmula no tópico de
  Pitágoras) e os limites de hora/ângulo; nunca repetir dentro da sessão (encurtar a sessão se faltar);
  ampliar os geradores citados para ≥ 20 variações por nível. Enunciados vindos da IA entram por `innerHTML`
  sem limpeza (`toProblems` em `src/professorLLM.ts`): permitir só `<b>`.
- **Pronto quando:** teste: para toda série/tópico/nível, lote de 20 sem repetição e ≥ 12 enunciados distintos.

### P1-6. Regras de XP, meta e tempo [código; itens marcados foram testados]
- **Meta diária invertida:** `autoDailyGoalFor` (`app.ts:372-378`) = `tempoMédio × 50 × 10 / minutosDeFoco`.
  Perfil novo de 7 anos recebe 1.190 XP/dia [testado], mais que duas fases perfeitas, e quem responde mais
  devagar ganha meta maior. Refazer: sessão ideal (min) × questões por minuto realistas × 10 XP × ~0,8.
- **XP sem limite:** treino de reforço, Treino Inteligente e Anzan pagam XP toda vez (`app.ts:1954`, `2730`);
  repetir fase sem 3 estrelas paga de novo (`app.ts:1951`). Como 1.000 XP = 1 h de celular, dá para
  "fabricar" tempo repetindo a tabuada do 1. Criar teto diário por fonte e retorno decrescente por tópico.
- **Sem resgate:** `phoneMinutes` (`app.ts:369`) só cresce; os pais não têm como debitar minutos usados.
  Adicionar "resgatar minutos" no painel, com histórico.
- **Virada do dia:** `rolloverDay` só roda ao carregar (`app.ts:235`, `331`). Com o app aberto depois da
  meia-noite, XP e meta continuam no dia anterior. Chamar em `save()` e em `visibilitychange`.
- **Minutos estudados:** `Math.round` por sessão (`app.ts:1938`) zera sessões curtas. Acumular segundos.
- **Reset ressuscita no modo servidor [testado]:** `resetProfile` (`app.ts:401-405`) envia progresso vazio sem
  o cabeçalho `X-Allow-Reset: 1`; o servidor responde 409 (`server.js:354-363`, `1145`) e a sincronização
  seguinte devolve o progresso antigo. Enviar o cabeçalho no reset.
- **Estados mortos:** `blockedPhone`, `frozen` e `FOCUS_XP_BLOCKED` nunca viram `true`; remover os textos
  "celular bloqueado" e "dia congelado" (`app.ts:654`, `998-999`, `3651-3652`). `app.ts:3720` diz "<70%",
  mas o limiar é 75% (`app.ts:438`).
- **Pausa:** `CONTINUOUS_STUDY_SEC` (`app.ts:1599-1611`) não zera após um tempo parado: quem volta horas
  depois recebe a pausa obrigatória na primeira lição.

### P1-7. Telas [testado]
- **Beco sem saída:** ao terminar a aula, o modal de preparação abre por cima; "⬅️ Voltar" deixa a criança
  numa aula morta, onde "Sair da aula" e "Próximo" não fazem nada. `startPhase` não passa `onCancel`
  (`app.ts:1366-1382`): o cancelar deve voltar ao mapa.
- **Celular pequeno:** em 360×640 o cabeçalho ocupa 216 px e as alternativas ficam fora da tela em 6 de 6
  questões (em 390×844, 2 de 6). Durante a lição: cabeçalho compacto (vidas, progresso, sair), esconder
  perfil/meta/câmera, alternativas em grade 2×2 visíveis sem rolar. Em 360×640 o topo do modal de preparação é cortado.
- O botão de som flutuante cobre "📖 Aula" na Tabuada e alternativas na lição: mover para a barra superior.
- O modal mostra "5 vidas" em treinos que não têm vidas. "Repitir fase" → "Repetir fase" (`index.html:311`).
- No mapa, cada fase repete o nome do tópico (cabeçalho + linha): unificar.
- O botão voltar do Android fecha o app: usar a History API por tela.
- Tom binaural de 40 Hz toca em toda lição com o som ligado (`app.ts:1112`, `2619`); a base científica citada
  no comentário não é sobre estudo infantil. Tornar opcional, desligado por padrão, separado dos efeitos.

---

## P2 — Robustez, compatibilidade e dados

1. **Sem checagem de tipos** (o esbuild não verifica). `tsc --noEmit --strict` acusa só 10 erros no app: os 5
   do P0-5, `tutorUI.ts:93`, `dashboard.ts:50` (`currentStreak` não existe) e 3 usos de
   `Promise.withResolvers`. Criar `tsconfig.json` (strict), `npm run typecheck` e zerar.
2. **`Promise.withResolvers`** (`gen.ts:70`, `gen.ts:100`, `app.ts:3450`) não existe em Safari < 17.4 nem
   Chrome < 119: em iPad antigo a voz quebra e o Professor Virtual não inicia para perfil sem data de
   nascimento. Trocar por `new Promise`; definir `--target` no esbuild (ex.: `es2020,safari14,chrome90`).
3. **HTML sem escape:** nomes de perfil, rótulos de vídeo e mensagens do chat entram por `innerHTML`
   (`app.ts:753-756`, `2162`, `3502-3503`, `3591`, `3672`, `3825`). Usar `textContent` ou o `escapeHtml` que
   já existe (`app.ts:2916`). Fica mais grave quando houver sincronização entre aparelhos.
4. **Progresso só no navegador:** não há exportar/importar dentro do app nem `navigator.storage.persist()`;
   o Safari pode apagar dados de site não instalado na tela inicial. Adicionar backup (arquivo ou código)
   no Painel Pai&Mãe e pedir persistência.
5. **Sincronizar entre aparelhos** (objetivo do dono; não existe no site). Proposta: funções `/api/*` na
   Vercel + banco (decidir com o dono: Upstash Redis, Neon ou Supabase), "código da família" + PIN, a mesma
   regra `updatedAt` com fusão de campos monotônicos (maior estrela, menor tempo, histórico por dia).
6. **Kanji com glifo japonês:** não há `lang="ja"` em lugar nenhum; em aparelho sem japonês nas preferências
   o sistema pode desenhar formas chinesas. Marcar `lang="ja"` em `glyph()` (`core.ts:165`), nos visuais e
   nas alternativas do Kokugo. A fonte "M PLUS Rounded 1c" é citada em `styles.css:19` e nunca carregada:
   hospedar um subconjunto ou tirar da lista.
7. **Servidor local:** `db.js`/`sqlite3` só fazem `init()` e nunca são usados (remover a dependência nativa);
   a voz usa o endpoint não oficial `translate_tts` (`server.js:1267`), que pode parar a qualquer momento;
   validar o cabeçalho `Host` (proteção contra DNS rebinding); o `.bat` cai num `python -m http.server` que
   serve a pasta inteira, incluindo `.env` e `data/`; os atalhos matam qualquer processo nas portas 8931/9000;
   `Iniciar_Servidor.desktop` versiona um caminho absoluto da máquina.
8. **Cabeçalhos na Vercel:** CSP, `Permissions-Policy` (câmera e microfone só na própria origem),
   `Referrer-Policy`, `frame-ancestors`.

## P3 — Limpeza e organização

- Remover o que não é usado: `src/sync.ts`, `src/gamification.ts`, `src/leaderboard.ts`, `src/reports.ts`,
  `src/dashboard.ts` (segundo painel, com métricas erradas, aberto em `app.ts:3743-3749`), as funções de
  analytics em `gen.ts:17-63`, a pasta `mobile/`, e o handler duplicado de `btn-admin-close-study`
  (`app.ts:3869-3875` é sobrescrito por `3887`).
- Não versionar `app.js` (1,1 MB minificado): gerar no build.
- Dividir `app.ts` por área (estado/armazenamento, lição, telas, áudio/efeitos, câmera, PWA), aos poucos e
  com testes; mover tipos compartilhados para `types.ts` (hoje `dashboard.ts` importa de `app.ts`).
- Documentação: criar `README.md` (rodar, testar, publicar); apagar ou mover para `docs/` os resumos antigos
  (`DEPLOYMENT_SUMMARY`, `FINAL_SUMMARY`, `PIPELINE_FINAL`, `PRODUCTION_CHECKLIST`, `ROADMAP_DADOS`,
  `MASSIVE_EXERCISE_PLAN`, `SETUP_COMPLETO`); atualizar `METODO_DE_ESTUDO.md` (o aviso de que os kanji não
  foram conferidos pode sair).
- `package.json`: `engines.node` ≥ 20.
- CI no GitHub Actions: `typecheck` + `test` + `build` a cada push.

## Testes a criar (cada um trava um defeito desta lista)

| Teste | Afirmação |
|---|---|
| Faixa por série (P1-1) | para cada série/fase/nível: só operações permitidas; maior número ≤ limite da série |
| Ids únicos (P1-3) | nenhum id de questão se repete entre níveis ou fases |
| Sessão do Professor (P1-5) | lote de 20 por série/tópico/nível: 0 repetições, ≥ 12 enunciados distintos |
| Validador (P1-5) | exercícios com "1 L = 1000 mL", "3 m", "a² + b² = c²", "30 minutos", "360°" são aceitos |
| Meta diária (P1-6) | meta cresce com a idade e não cresce quando o tempo médio piora |
| Virada do dia (P1-6) | salvar depois da meia-noite arquiva o dia anterior e zera `xpToday` |
| Pré-cache (P0-7) | todo arquivo listado em `sw.js` existe na pasta de saída e na lista do `server.js` |
| Ponta a ponta (Playwright) | home abre; Tabuada pratica; fase completa; cancelar o modal após a aula volta ao mapa; offline após 1 visita mostra a home; nenhuma requisição a `127.0.0.1` no site; `/mario-world.html` abre |

## Ordem sugerida

1. P0-1 e P0-2 (um commit; publicar e conferir com `curl`).
2. P0-4 → P0-3 → P0-5 (backend opcional, voz, remoção do tutor).
3. P0-6, P0-7, P0-8.
4. P2-1 e P2-2 (tipos e compatibilidade), antes de mexer em conteúdo.
5. P1-1 a P1-5 (conteúdo), cada um com seu teste.
6. P1-6, P1-7; depois o restante de P2 e P3.

## Decisões que dependem do dono

- Tabela de dificuldade por série (P1-1) e pré-tabuada no 1º ano (P1-2).
- Tamanho das fases, vidas e critério de estrelas por série (P1-3).
- Trilha única nas matérias de texto (P1-4).
- Banco de dados para sincronizar aparelhos; site público ou com acesso restrito (P2-5, P0-1).
- Manter ou remover: câmera de foco, tom de 40 Hz, recompensa de YouTube, tema "Mario".
