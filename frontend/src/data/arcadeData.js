// ═══════════════════════════════════════════════════════════════════
// DADOS DOS 6 JOGOS — Arcade Bíblico Unificado 1Convite
// Revisado teologicamente e ortograficamente
// ═══════════════════════════════════════════════════════════════════

// ═══════ 1. QUIZ BÍBLICO ═══════
export const ARCADE_QUIZ_QUESTIONS = [
  // ── FÁCIL ──
  {
    question: 'Quem construiu a Arca para salvar sua família e os animais do dilúvio?',
    options: ['Abraão', 'Noé', 'Moisés', 'Davi'],
    answer: 1,
    difficulty: 'facil',
    explanation: 'Noé obedeceu fielmente às instruções de Deus para construir a arca.',
    verse: 'Gênesis 6:14'
  },
  {
    question: 'Qual é o primeiro livro da Bíblia?',
    options: ['Êxodo', 'Gênesis', 'Levítico', 'Números'],
    answer: 1,
    difficulty: 'facil',
    explanation: 'Gênesis significa "origem" ou "princípio" e narra a criação.',
    verse: 'Gênesis 1:1'
  },
  {
    question: 'Quantos mandamentos Deus entregou a Moisés no Monte Sinai?',
    options: ['5', '7', '10', '12'],
    answer: 2,
    difficulty: 'facil',
    explanation: 'Deus escreveu os Dez Mandamentos em duas tábuas de pedra.',
    verse: 'Êxodo 20:1-17'
  },
  {
    question: 'Qual profeta foi engolido por um grande peixe?',
    options: ['Pedro', 'Paulo', 'Jonas', 'Jeremias'],
    answer: 2,
    difficulty: 'facil',
    explanation: 'Jonas permaneceu três dias e três noites no ventre do grande peixe.',
    verse: 'Jonas 1:17'
  },
  {
    question: 'De qual árvore Deus ordenou que Adão e Eva não comessem no Éden?',
    options: ['Árvore do cedro', 'Árvore do conhecimento do bem e do mal', 'Figueira do campo', 'Oliveira do oriente'],
    answer: 1,
    difficulty: 'facil',
    explanation: 'A Bíblia fala do fruto da árvore do conhecimento do bem e do mal.',
    verse: 'Gênesis 2:17'
  },
  {
    question: 'Quem venceu o gigante Golias com uma funda e uma pedra?',
    options: ['Saul', 'Davi', 'Salomão', 'Josué'],
    answer: 1,
    difficulty: 'facil',
    explanation: 'Davi confiou no nome do Senhor dos Exércitos e venceu o gigante.',
    verse: '1 Samuel 17:45-50'
  },
  {
    question: 'Quantos apóstolos Jesus escolheu inicialmente para andar com Ele?',
    options: ['10', '11', '12', '14'],
    answer: 2,
    difficulty: 'facil',
    explanation: 'Jesus chamou doze apóstolos para estarem com Ele e pregarem o Reino.',
    verse: 'Marcos 3:14'
  },
  {
    question: 'Qual era o nome da mãe de Jesus?',
    options: ['Marta', 'Maria', 'Sara', 'Rebeca'],
    answer: 1,
    difficulty: 'facil',
    explanation: 'Maria recebeu o anúncio do anjo Gabriel em Nazaré.',
    verse: 'Lucas 1:26-31'
  },
  {
    question: 'Em que cidade Jesus nasceu?',
    options: ['Nazaré', 'Jerusalém', 'Belém', 'Cafarnaum'],
    answer: 2,
    difficulty: 'facil',
    explanation: 'Jesus nasceu em Belém da Judeia, cumprindo a profecia de Miqueias.',
    verse: 'Mateus 2:1'
  },
  {
    question: 'Em qual rio Jesus foi batizado por João Batista?',
    options: ['Nilo', 'Eufrates', 'Jordão', 'Tigre'],
    answer: 2,
    difficulty: 'facil',
    explanation: 'Quando Jesus saiu das águas do Jordão, os céus se abriram.',
    verse: 'Mateus 3:13-16'
  },

  // ── MÉDIO ──
  {
    question: 'Quantos livros compõem a Bíblia protestante (Antigo + Novo Testamento)?',
    options: ['64', '66', '68', '72'],
    answer: 1,
    difficulty: 'medio',
    explanation: 'São 39 livros no Antigo Testamento e 27 no Novo Testamento.',
    verse: '2 Timóteo 3:16'
  },
  {
    question: 'Qual o significado do nome "Emanuel"?',
    options: ['Deus é forte', 'Deus conosco', 'Deus é fiel', 'Deus é amor'],
    answer: 1,
    difficulty: 'medio',
    explanation: 'Emanuel vem do hebraico e significa literalmente "Deus conosco".',
    verse: 'Mateus 1:23'
  },
  {
    question: 'Quem foi o primeiro rei de Israel?',
    options: ['Davi', 'Salomão', 'Saul', 'Roboão'],
    answer: 2,
    difficulty: 'medio',
    explanation: 'Saul, da tribo de Benjamim, foi ungido pelo profeta Samuel.',
    verse: '1 Samuel 10:1'
  },
  {
    question: 'Em quantos dias Deus realizou a obra da Criação antes de descansar no sétimo?',
    options: ['5', '6', '7', '8'],
    answer: 1,
    difficulty: 'medio',
    explanation: 'Deus criou todas as coisas em seis dias e abençoou o sétimo dia.',
    verse: 'Gênesis 2:2'
  },
  {
    question: 'Qual discípulo entregou Jesus por trinta moedas de prata?',
    options: ['Pedro', 'Paulo', 'Judas Iscariotes', 'Tomé'],
    answer: 2,
    difficulty: 'medio',
    explanation: 'Judas Iscariotes combinou entregar Jesus aos principais sacerdotes.',
    verse: 'Mateus 26:14-16'
  },
  {
    question: 'Quantos livros tem o Novo Testamento?',
    options: ['25', '27', '29', '31'],
    answer: 1,
    difficulty: 'medio',
    explanation: 'O Novo Testamento vai do Evangelho de Mateus até o livro de Apocalipse.',
    verse: 'Apocalipse 1:1'
  },
  {
    question: 'Qual é o versículo mais longo da Bíblia?',
    options: ['João 3:16', 'Salmos 119:1', 'Ester 8:9', 'Romanos 8:28'],
    answer: 2,
    difficulty: 'medio',
    explanation: 'Ester 8:9 descreve em detalhes o decreto real enviado a todas as 127 províncias.',
    verse: 'Ester 8:9'
  },
  {
    question: 'Quem escreveu a maior parte das epístolas do Novo Testamento?',
    options: ['Pedro', 'João', 'Paulo', 'Tiago'],
    answer: 2,
    difficulty: 'medio',
    explanation: 'O apóstolo Paulo escreveu 13 cartas dirigidas a igrejas e líderes cristãos.',
    verse: 'Romanos 1:1'
  },
  {
    question: 'Qual é o nome do jardim onde Jesus orou antes de ser preso?',
    options: ['Jardim do Éden', 'Getsêmani', 'Jericó', 'Betânia'],
    answer: 1,
    difficulty: 'medio',
    explanation: 'No Getsêmani, Jesus orou: "Não seja feita a minha vontade, mas a tua".',
    verse: 'Mateus 26:36'
  },
  {
    question: 'De qual cidade Deus chamou Abraão originalmente?',
    options: ['Egito', 'Ur dos Caldeus', 'Canaã', 'Damasco'],
    answer: 1,
    difficulty: 'medio',
    explanation: 'Abraão saiu de Ur dos Caldeus pela fé, rumo à terra que Deus lhe mostraria.',
    verse: 'Gênesis 11:31'
  },

  // ── AVANÇADO ──
  {
    question: 'Qual o nome hebraico usado para o conjunto das Escrituras do Antigo Testamento?',
    options: ['Torá', 'Tanakh', 'Septuaginta', 'Pentateuco'],
    answer: 1,
    difficulty: 'avancado',
    explanation: 'Tanakh é o acrônimo de Torá (Lei), Neviim (Profetas) e Ketuvim (Escritos).',
    verse: 'Lucas 24:44'
  },
  {
    question: 'Quantos livros de Profetas Menores existem no Antigo Testamento?',
    options: ['9', '10', '12', '14'],
    answer: 2,
    difficulty: 'avancado',
    explanation: 'Os 12 profetas menores vão de Oseias a Malaquias.',
    verse: 'Malaquias 4:5'
  },
  {
    question: 'Qual o grande tema central da Carta aos Romanos?',
    options: ['A construção do templo', 'A justificação pela fé e a graça de Deus', 'As leis cerimoniais', 'As viagens de Elias'],
    answer: 1,
    difficulty: 'avancado',
    explanation: 'Paulo expõe o Evangelho como poder de Deus para salvação de todo o que crê.',
    verse: 'Romanos 1:16-17'
  },
  {
    question: 'Quem foi o pai do rei Salomão?',
    options: ['Saul', 'Davi', 'Ezequias', 'Roboão'],
    answer: 1,
    difficulty: 'avancado',
    explanation: 'Salomão era filho de Davi e Bate-Seba e sucedeu ao trono de Israel.',
    verse: '1 Reis 1:30'
  },
  {
    question: 'Qual foi a frase final de Jesus na cruz registrada no Evangelho de João?',
    options: ['Está consumado', 'Pai, perdoa-lhes', 'Hoje estarás comigo no paraíso', 'Tenho sede'],
    answer: 0,
    difficulty: 'avancado',
    explanation: '"Tetelestai" (Está consumado) declara a obra da redenção completa.',
    verse: 'João 19:30'
  },
  {
    question: 'Em qual cidade Estêvão, o primeiro mártir cristão, foi apedrejado?',
    options: ['Jerusalém', 'Antioquia', 'Roma', 'Alexandria'],
    answer: 0,
    difficulty: 'avancado',
    explanation: 'Estêvão foi levado para fora dos muros de Jerusalém após seu discurso ao Sinédrio.',
    verse: 'Atos 7:58'
  },
  {
    question: 'Quantos capítulos tem o livro de Salmos?',
    options: ['148', '150', '152', '155'],
    answer: 1,
    difficulty: 'avancado',
    explanation: 'O Saltério reúne 150 cânticos e orações do povo de Deus.',
    verse: 'Salmos 150:6'
  },
  {
    question: 'Qual foi o primeiro sinal milagroso realizado por Jesus segundo João?',
    options: ['Curar um cego', 'Transformar água em vinho', 'Multiplicar pães', 'Acalmar a tempestade'],
    answer: 1,
    difficulty: 'avancado',
    explanation: 'Jesus realizou esse primeiro sinal em um casamento em Caná da Galileia.',
    verse: 'João 2:1-11'
  },
  {
    question: 'Qual escriba fiel registrou as profecias ditadas pelo profeta Jeremias?',
    options: ['Neemias', 'Baruque', 'Zorobabel', 'Ageu'],
    answer: 1,
    difficulty: 'avancado',
    explanation: 'Baruque escreveu no rolo todas as palavras que Jeremias lhe ditou.',
    verse: 'Jeremias 36:4'
  },
  {
    question: 'Em qual ilha o apóstolo João recebeu as visões do Apocalipse?',
    options: ['Chipre', 'Creta', 'Patmos', 'Malta'],
    answer: 2,
    difficulty: 'avancado',
    explanation: 'João estava exilado na ilha de Patmos por causa da Palavra de Deus.',
    verse: 'Apocalipse 1:9'
  }
];

// ═══════ 2. QUEM SOU EU? (CHARADAS BÍBLICAS) ═══════
export const ARCADE_CHARADAS_QUESTIONS = [
  // ── FÁCIL / KIDS ──
  {
    clues: [
      'Deus mandou eu construir um grande barco de madeira.',
      'Coloquei casais de todos os animais para salvá-los.',
      'Choveu durante 40 dias e 40 noites no dilúvio.',
      'Soltei uma pomba que voltou com um ramo de oliveira.'
    ],
    options: ['Moisés', 'Noé', 'Abraão', 'Ló'],
    answer: 1,
    difficulty: 'facil',
    verse: 'Gênesis 6–8'
  },
  {
    clues: [
      'Eu era um jovem pastor de ovelhas que amava a Deus.',
      'Toquei harpa para acalmar o rei Saul.',
      'Enfrentei o gigante Golias com uma funda e uma pedra.',
      'Mais tarde me tornei um grande rei de Israel.'
    ],
    options: ['Salomão', 'Davi', 'Saul', 'Josué'],
    answer: 1,
    difficulty: 'facil',
    verse: '1 Samuel 16–17'
  },
  {
    clues: [
      'Quando bebê, fui colocado em um cestinho no rio Nilo.',
      'Deus me chamou de uma sarça que ardia sem se queimar.',
      'Estendi meu cajado e o Mar Vermelho se abriu.',
      'Recebi as tábuas dos Dez Mandamentos no Monte Sinai.'
    ],
    options: ['Aarão', 'Josué', 'Moisés', 'Gideão'],
    answer: 2,
    difficulty: 'facil',
    verse: 'Êxodo 2–20'
  },
  {
    clues: [
      'Tentei fugir de Deus entrando em um navio para Társis.',
      'Uma grande tempestade se levantou no mar.',
      'Fui engolido por um grande peixe e fiquei 3 dias lá dentro.',
      'Depois fui pregar arrependimento na cidade de Nínive.'
    ],
    options: ['Jeremias', 'Isaías', 'Jonas', 'Elias'],
    answer: 2,
    difficulty: 'facil',
    verse: 'Jonas 1–3'
  },
  {
    clues: [
      'Orava a Deus com a janela aberta três vezes ao dia.',
      'Homens invejosos fizeram uma lei proibindo orar a Deus.',
      'Fui jogado na cova dos leões por continuar fiel.',
      'Deus enviou Seu anjo e fechou a boca dos leões.'
    ],
    options: ['Daniel', 'Ezequiel', 'José', 'Samuel'],
    answer: 0,
    difficulty: 'facil',
    verse: 'Daniel 6'
  },
  {
    clues: [
      'Recebi do Senhor uma força extraordinária.',
      'Venci um leão com as próprias mãos.',
      'Fui juiz de Israel e enfrentei os filisteus.',
      'Dalila descobriu o segredo do meu voto de nazireu.'
    ],
    options: ['Gideão', 'Sansão', 'Baraque', 'Jefté'],
    answer: 1,
    difficulty: 'facil',
    verse: 'Juízes 13–16'
  },
  {
    clues: [
      'Fui formado do pó da terra pelas mãos de Deus.',
      'Vivi no lindo Jardim do Éden.',
      'Recebi a tarefa de dar nome aos animais.',
      'Fui o primeiro ser humano a viver na Terra.'
    ],
    options: ['Sete', 'Caim', 'Adão', 'Noé'],
    answer: 2,
    difficulty: 'facil',
    verse: 'Gênesis 2'
  },
  {
    clues: [
      'Meu pai Jacó me deu uma túnica especial colorida.',
      'Tive sonhos proféticos sobre feixes de trigo e estrelas.',
      'Fui vendido por meus irmãos, mas Deus estava comigo.',
      'Interpretei os sonhos do Faraó e virei governador do Egito.'
    ],
    options: ['Benjamim', 'José', 'Judá', 'Rúben'],
    answer: 1,
    difficulty: 'facil',
    verse: 'Gênesis 37–41'
  },

  // ── MÉDIO ──
  {
    clues: [
      'Tornei-me rainha na Pérsia sendo judia.',
      'Arrisquei minha vida ao me apresentar diante do rei sem ser chamada.',
      'Meu nome hebraico era Hadassa, e meu nome persa significa "estrela".',
      'Jejuei por três dias para salvar meu povo.'
    ],
    options: ['Dalila', 'Ester', 'Rute', 'Jael'],
    answer: 1,
    difficulty: 'medio',
    verse: 'Ester 4:14-16'
  },
  {
    clues: [
      'Eu era pescador antes de seguir a Jesus.',
      'Caminhei brevemente sobre as águas do mar.',
      'Neguei Jesus três vezes, mas fui restaurado por Ele.',
      'Preguei no dia de Pentecostes e quase três mil pessoas creram.'
    ],
    options: ['Paulo', 'João', 'Tiago', 'Pedro'],
    answer: 3,
    difficulty: 'medio',
    verse: 'Atos 2:14-41'
  },
  {
    clues: [
      'Fui profetisa e juíza em Israel.',
      'Atendia o povo debaixo de uma palmeira.',
      'Encorajei Baraque na batalha contra Sísara.',
      'Cantei um belo cântico de vitória ao Senhor.'
    ],
    options: ['Ester', 'Rute', 'Débora', 'Sara'],
    answer: 2,
    difficulty: 'medio',
    verse: 'Juízes 4–5'
  },
  {
    clues: [
      'Fui um rei muito sábio em Israel.',
      'Em um sonho, pedi a Deus sabedoria para governar.',
      'Escrevi muitos provérbios e o livro de Eclesiastes.',
      'Construí o primeiro Templo em Jerusalém.'
    ],
    options: ['Davi', 'Salomão', 'Ezequias', 'Josias'],
    answer: 1,
    difficulty: 'medio',
    verse: '1 Reis 3:5-12'
  },
  {
    clues: [
      'Deixei minha terra de Moabe para cuidar da minha sogra Noemi.',
      'Disse: "O teu povo é o meu povo, o teu Deus é o meu Deus".',
      'Colhi espigas nos campos de Boaz.',
      'Tornei-me bisavó do rei Davi.'
    ],
    options: ['Rute', 'Ana', 'Miriã', 'Raquel'],
    answer: 0,
    difficulty: 'medio',
    verse: 'Rute 1:16'
  },
  {
    clues: [
      'Fui um profeta corajoso nos dias do rei Acabe.',
      'Orei e não choveu sobre a terra por três anos e meio.',
      'No Monte Carmelo, fogo do céu consumiu o altar.',
      'Fui levado ao céu em um redemoinho com carruagem de fogo.'
    ],
    options: ['Eliseu', 'Elias', 'Isaías', 'Samuel'],
    answer: 1,
    difficulty: 'medio',
    verse: '2 Reis 2:11'
  },

  // ── AVANÇADO ──
  {
    clues: [
      'Fui a voz que clama no deserto preparando o caminho do Senhor.',
      'Vivia no deserto e me vestia com pelos de camelo.',
      'Batizei Jesus no rio Jordão.',
      'Disse: "Convém que Ele cresça e que eu diminua".'
    ],
    options: ['Isaías', 'Jeremias', 'João Batista', 'Elias'],
    answer: 2,
    difficulty: 'avancado',
    verse: 'João 3:30'
  },
  {
    clues: [
      'Era parente de Maria, mãe de Jesus.',
      'Meu marido se chamava Zacarias e era sacerdote.',
      'Fui mãe de João Batista em idade avançada.',
      'Ao ouvir a saudação de Maria, o bebê saltou de alegria em meu ventre.'
    ],
    options: ['Isabel', 'Ana', 'Marta', 'Lídia'],
    answer: 0,
    difficulty: 'avancado',
    verse: 'Lucas 1:41-45'
  },
  {
    clues: [
      'Fui sacerdote e escriba dedicado à Lei do Senhor.',
      'Conduzi um retorno de exilados da Babilônia para Jerusalém.',
      'Li o livro da Lei diante do povo reunido na praça.',
      'Liderei um grande avivamento de confissão e ensino.'
    ],
    options: ['Esdras', 'Neemias', 'Ageu', 'Malaquias'],
    answer: 0,
    difficulty: 'avancado',
    verse: 'Esdras 7:10'
  },
  {
    clues: [
      'Fui escolhido como um dos sete diáconos cheios do Espírito Santo.',
      'Meu nome em grego significa "coroa".',
      'Antes de morrer, vi os céus abertos e Jesus em pé à direita de Deus.',
      'Tornei-me o primeiro mártir da Igreja.'
    ],
    options: ['Estêvão', 'Filipe', 'Barnabé', 'Timóteo'],
    answer: 0,
    difficulty: 'avancado',
    verse: 'Atos 7:55-60'
  },
  {
    clues: [
      'Era copeiro do rei Artaxerxes na Pérsia.',
      'Chorei ao saber que os muros de Jerusalém estavam em ruínas.',
      'Liderando o povo, reconstruí os muros em apenas 52 dias.',
      'Trabalhávamos com uma mão na obra e outra segurando a arma.'
    ],
    options: ['Esdras', 'Neemias', 'Zorobabel', 'Mardoqueu'],
    answer: 1,
    difficulty: 'avancado',
    verse: 'Neemias 6:15'
  },
  {
    clues: [
      'Eu era um cobrador de impostos rico em Jericó.',
      'Como era de baixa estatura, subi em uma árvore para ver Jesus.',
      'Jesus me chamou pelo nome e hospedou-se em minha casa.',
      'Prometi devolver quatro vezes mais a quem tivesse defraudado.'
    ],
    options: ['Mateus', 'Zaqueu', 'Nicodemos', 'Cornélio'],
    answer: 1,
    difficulty: 'avancado',
    verse: 'Lucas 19:1-10'
  }
];

// ═══════ 3. FORCA BÍBLICA ═══════
export const ARCADE_FORCA_WORDS = [
  // ── FÁCIL ──
  { word: 'ARCA', tip: 'Barco que Noé construiu para o dilúvio', difficulty: 'facil', verse: 'Gênesis 6:14' },
  { word: 'MOISES', tip: 'Líder que libertou Israel do Egito', difficulty: 'facil', verse: 'Êxodo 3:10' },
  { word: 'DAVI', tip: 'Pastor de ovelhas que venceu Golias e se tornou rei', difficulty: 'facil', verse: '1 Samuel 17:50' },
  { word: 'JESUS', tip: 'O Filho de Deus, Salvador da humanidade', difficulty: 'facil', verse: 'Mateus 1:21' },
  { word: 'PEDRO', tip: 'Apóstolo que caminhou sobre as águas', difficulty: 'facil', verse: 'Mateus 14:29' },
  { word: 'ADAO', tip: 'Primeiro homem criado por Deus', difficulty: 'facil', verse: 'Gênesis 2:7' },
  { word: 'EVA', tip: 'Primeira mulher criada por Deus', difficulty: 'facil', verse: 'Gênesis 3:20' },
  { word: 'NOE', tip: 'Homem justo que sobreviveu ao dilúvio', difficulty: 'facil', verse: 'Gênesis 6:9' },
  { word: 'ESTRELA', tip: 'Sinal no céu que os Magos seguiram até Jesus', difficulty: 'facil', verse: 'Mateus 2:2' },
  { word: 'PAZ', tip: 'Jesus disse: "Deixo-vos a minha ___"', difficulty: 'facil', verse: 'João 14:27' },

  // ── MÉDIO ──
  { word: 'CANA', tip: 'Vila da Galileia onde Jesus fez seu primeiro milagre', difficulty: 'medio', verse: 'João 2:11' },
  { word: 'GETSEMANI', tip: 'Jardim onde Jesus orou antes de ser preso', difficulty: 'medio', verse: 'Mateus 26:36' },
  { word: 'PENTECOSTES', tip: 'Festa em que o Espírito Santo desceu sobre a Igreja', difficulty: 'medio', verse: 'Atos 2:1-4' },
  { word: 'SAMARIA', tip: 'Região onde Jesus conversou com a mulher junto ao poço', difficulty: 'medio', verse: 'João 4:7' },
  { word: 'CALVARIO', tip: 'Local onde Jesus foi crucificado', difficulty: 'medio', verse: 'Lucas 23:33' },
  { word: 'FARISEU', tip: 'Grupo religioso que frequentemente debatia com Jesus', difficulty: 'medio', verse: 'Mateus 23:2' },
  { word: 'BARTIMEU', tip: 'Cego que clamou a Jesus perto de Jericó e foi curado', difficulty: 'medio', verse: 'Marcos 10:46' },
  { word: 'BETANIA', tip: 'Aldeia onde Jesus ressuscitou Lázaro', difficulty: 'medio', verse: 'João 11:1' },
  { word: 'CORINTO', tip: 'Cidade grega para a qual Paulo escreveu duas cartas', difficulty: 'medio', verse: '1 Coríntios 1:2' },
  { word: 'EFESO', tip: 'Cidade da Ásia que recebeu uma das cartas de Paulo', difficulty: 'medio', verse: 'Efésios 1:1' },

  // ── AVANÇADO ──
  { word: 'BELEM', tip: 'Cidade de Davi onde Jesus nasceu', difficulty: 'avancado', verse: 'Miqueias 5:2' },
  { word: 'ZACARIAS', tip: 'Pai de João Batista, que ficou mudo até o nascimento do filho', difficulty: 'avancado', verse: 'Lucas 1:20' },
  { word: 'TABERNACULO', tip: 'Santuário portátil que Israel levava no deserto', difficulty: 'avancado', verse: 'Êxodo 25:8-9' },
  { word: 'MANA', tip: 'Pão do céu que alimentou Israel no deserto', difficulty: 'avancado', verse: 'Êxodo 16:31' },
  { word: 'SERAFIM', tip: 'Anjo de seis asas visto por Isaías clamando "Santo, Santo, Santo"', difficulty: 'avancado', verse: 'Isaías 6:2-3' },
  { word: 'CEDRO', tip: 'Madeira nobre do Líbano usada no Templo de Salomão', difficulty: 'avancado', verse: '1 Reis 5:6' },
  { word: 'QUERUBIM', tip: 'Anjo colocado para guardar o caminho da Árvore da Vida', difficulty: 'avancado', verse: 'Gênesis 3:24' },
  { word: 'MURMURACAO', tip: 'Reclamação frequente de Israel no deserto', difficulty: 'avancado', verse: 'Êxodo 16:7' },
  { word: 'NARDO', tip: 'Perfume precioso com o qual Maria ungiu os pés de Jesus', difficulty: 'avancado', verse: 'João 12:3' },
  { word: 'PATMOS', tip: 'Ilha onde o apóstolo João escreveu o Apocalipse', difficulty: 'avancado', verse: 'Apocalipse 1:9' }
];

// ═══════ 4. CAÇA-PALAVRAS BÍBLICO ═══════
export const ARCADE_CACA_PALAVRAS_LIST = [
  // ── FÁCIL ──
  { word: 'DEUS', difficulty: 'facil' },
  { word: 'FE', difficulty: 'facil' },
  { word: 'AMOR', difficulty: 'facil' },
  { word: 'PAZ', difficulty: 'facil' },
  { word: 'VIDA', difficulty: 'facil' },
  { word: 'LUZ', difficulty: 'facil' },
  { word: 'REI', difficulty: 'facil' },
  { word: 'ARCA', difficulty: 'facil' },
  { word: 'CEU', difficulty: 'facil' },
  { word: 'TERRA', difficulty: 'facil' },
  { word: 'NOE', difficulty: 'facil' },
  { word: 'DAVI', difficulty: 'facil' },
  { word: 'MAR', difficulty: 'facil' },
  { word: 'SOL', difficulty: 'facil' },

  // ── MÉDIO ──
  { word: 'CRUZ', difficulty: 'medio' },
  { word: 'GRACA', difficulty: 'medio' },
  { word: 'PERDAO', difficulty: 'medio' },
  { word: 'ORACAO', difficulty: 'medio' },
  { word: 'IGREJA', difficulty: 'medio' },
  { word: 'BIBLIA', difficulty: 'medio' },
  { word: 'ANJO', difficulty: 'medio' },
  { word: 'PAULO', difficulty: 'medio' },
  { word: 'PEDRO', difficulty: 'medio' },
  { word: 'MARIA', difficulty: 'medio' },
  { word: 'TOME', difficulty: 'medio' },
  { word: 'JOAO', difficulty: 'medio' },

  // ── AVANÇADO ──
  { word: 'PENTECOSTES', difficulty: 'avancado' },
  { word: 'EVANGELHO', difficulty: 'avancado' },
  { word: 'MISERICORDIA', difficulty: 'avancado' },
  { word: 'COMUNHAO', difficulty: 'avancado' },
  { word: 'BATISMO', difficulty: 'avancado' },
  { word: 'PROFECIA', difficulty: 'avancado' },
  { word: 'APOSTOLO', difficulty: 'avancado' },
  { word: 'CORDEIRO', difficulty: 'avancado' },
  { word: 'SACRIFICIO', difficulty: 'avancado' },
  { word: 'RESSURREICAO', difficulty: 'avancado' }
];

// Gera grade NxN com palavras posicionadas e salva coordenadas para sistema de Dica
export function generateCacaPalavrasGrid(wordList, gridSize = 10, maxWords = 6, allowBackwards = true) {
  const grid = [];
  const placedWords = [];
  const directions = allowBackwards
    ? [
        { dr: 0, dc: 1 },   // →
        { dr: 1, dc: 0 },   // ↓
        { dr: 1, dc: 1 },   // ↘
        { dr: 0, dc: -1 },  // ←
        { dr: -1, dc: 0 },  // ↑
        { dr: -1, dc: -1 }, // ↖
        { dr: -1, dc: 1 },  // ↗
        { dr: 1, dc: -1 }   // ↙
      ]
    : [
        { dr: 0, dc: 1 },   // →
        { dr: 1, dc: 0 },   // ↓
        { dr: 1, dc: 1 }    // ↘ (mais amigável no nível Fácil)
      ];

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      grid.push({ id: `caca-${r}-${c}`, r, c, char: '', wordIds: [] });
    }
  }

  const getCell = (r, c) => grid[r * gridSize + c];

  const shuffled = [...wordList].sort(() => Math.random() - 0.5);
  const wordsToPlace = shuffled.slice(0, Math.min(maxWords, shuffled.length));

  let wordIdCounter = 0;

  for (const wordObj of wordsToPlace) {
    const word = wordObj.word.toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (word.length > gridSize) continue;

    let placed = false;

    for (let attempt = 0; attempt < 500 && !placed; attempt++) {
      const dir = directions[Math.floor(Math.random() * directions.length)];
      const startR = Math.floor(Math.random() * gridSize);
      const startC = Math.floor(Math.random() * gridSize);

      const endR = startR + dir.dr * (word.length - 1);
      const endC = startC + dir.dc * (word.length - 1);

      if (endR < 0 || endR >= gridSize || endC < 0 || endC >= gridSize) continue;

      let canPlace = true;
      for (let i = 0; i < word.length; i++) {
        const cell = getCell(startR + dir.dr * i, startC + dir.dc * i);
        if (cell && cell.char && cell.char !== word[i]) {
          canPlace = false;
          break;
        }
      }

      if (canPlace) {
        const wordId = `word-${wordIdCounter++}`;
        const cellIds = [];
        for (let i = 0; i < word.length; i++) {
          const cell = getCell(startR + dir.dr * i, startC + dir.dc * i);
          if (cell) {
            cell.char = word[i];
            cell.wordIds.push(wordId);
            cellIds.push(cell.id);
          }
        }
        placedWords.push({
          id: wordId,
          word: wordObj.word.toUpperCase(),
          cellIds,
          found: false
        });
        placed = true;
      }
    }
  }

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (const cell of grid) {
    if (!cell.char) {
      cell.char = alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }

  return { grid, words: placedWords };
}

// ═══════ 5. JOGO DA MEMÓRIA BÍBLICO (ARCA DE NOÉ & SÍMBOLOS SAGRADOS) ═══════
export const ARCADE_MEMORIA_CARDS = [
  { id: 'arca', name: 'Arca de Noé', verse: 'Gênesis 6:14', color: '#b45309', bgLight: '#FEF3C7', bgDark: 'rgba(180, 83, 9, 0.25)', iconType: 'boat' },
  { id: 'pomba', name: 'Pomba da Paz', verse: 'Gênesis 8:11', color: '#0284c7', bgLight: '#E0F2FE', bgDark: 'rgba(2, 132, 199, 0.25)', iconType: 'dove' },
  { id: 'cordeiro', name: 'Cordeiro', verse: 'João 1:29', color: '#16a34a', bgLight: '#DCFCE7', bgDark: 'rgba(22, 163, 74, 0.25)', iconType: 'sheep' },
  { id: 'harpa', name: 'Harpa de Davi', verse: '1 Samuel 16:23', color: '#d97706', bgLight: '#FEF3C7', bgDark: 'rgba(217, 119, 6, 0.25)', iconType: 'music' },
  { id: 'peixe', name: 'Peixe de Jonas', verse: 'Jonas 1:17', color: '#0891b2', bgLight: '#CFFAFE', bgDark: 'rgba(8, 145, 178, 0.25)', iconType: 'fish' },
  { id: 'tabuas', name: 'Mandamentos', verse: 'Êxodo 20:1', color: '#7c3aed', bgLight: '#EDE9FE', bgDark: 'rgba(124, 58, 237, 0.25)', iconType: 'book' },
  { id: 'cruz', name: 'Cruz da Graça', verse: '1 Coríntios 1:18', color: '#dc2626', bgLight: '#FEE2E2', bgDark: 'rgba(220, 38, 38, 0.25)', iconType: 'cross' },
  { id: 'pao', name: 'Pão da Vida', verse: 'João 6:35', color: '#ea580c', bgLight: '#FFEDD5', bgDark: 'rgba(234, 88, 12, 0.25)', iconType: 'sun' },
  { id: 'coroa', name: 'Coroa da Vida', verse: 'Tiago 1:12', color: '#ca8a04', bgLight: '#FEF9C3', bgDark: 'rgba(202, 138, 4, 0.25)', iconType: 'crown' },
  { id: 'chama', name: 'Fogo do Altar', verse: 'Atos 2:3', color: '#e11d48', bgLight: '#FFE4E6', bgDark: 'rgba(225, 29, 72, 0.25)', iconType: 'flame' }
];

export function generateMemoriaDeck(pairCount = 8) {
  const pool = [...ARCADE_MEMORIA_CARDS]
    .sort(() => Math.random() - 0.5)
    .slice(0, Math.min(pairCount, ARCADE_MEMORIA_CARDS.length));

  const cards = [];
  pool.forEach(card => {
    cards.push({ uniqueId: `${card.id}-1`, cardId: card.id, name: card.name, verse: card.verse, color: card.color, bgLight: card.bgLight, bgDark: card.bgDark, iconType: card.iconType });
    cards.push({ uniqueId: `${card.id}-2`, cardId: card.id, name: card.name, verse: card.verse, color: card.color, bgLight: card.bgLight, bgDark: card.bgDark, iconType: card.iconType });
  });
  return cards.sort(() => Math.random() - 0.5);
}

// ═══════ 6. 1CONVITE KIDS (AVENTURA BÍBLICA INFANTIL) ═══════
export const ARCADE_KIDS_QUESTIONS = [
  {
    pergunta: 'Quem construiu uma grande arca para salvar sua família e os animais do dilúvio?',
    opcoes: ['Moisés', 'Noé', 'Davi', 'Abraão'],
    correta: 1,
    explicacao: 'Noé obedeceu a Deus com alegria e construiu a grande arca!',
    versiculo: 'Gênesis 6:14'
  },
  {
    pergunta: 'Qual jovem pastor venceu o gigante Golias com uma funda e uma pedra?',
    opcoes: ['Salomão', 'Sansão', 'Davi', 'José'],
    correta: 2,
    explicacao: 'Davi confiava no Senhor e venceu o gigante com coragem!',
    versiculo: '1 Samuel 17:49'
  },
  {
    pergunta: 'Quem foi colocado na cova dos leões e protegido pelo anjo de Deus?',
    opcoes: ['Daniel', 'Jonas', 'Elias', 'Pedro'],
    correta: 0,
    explicacao: 'Daniel orava todos os dias e Deus fechou a boca dos leões!',
    versiculo: 'Daniel 6:22'
  },
  {
    pergunta: 'Quem foi engolido por um grande peixe e orou a Deus de dentro dele?',
    opcoes: ['Paulo', 'Gideão', 'Jonas', 'Josué'],
    correta: 2,
    explicacao: 'Jonas pediu perdão a Deus, o peixe o levou até a praia e ele pregou em Nínive!',
    versiculo: 'Jonas 2:1-10'
  },
  {
    pergunta: 'Qual bebê foi colocado em um cestinho no rio Nilo para ser protegido?',
    opcoes: ['Moisés', 'Samuel', 'Isaque', 'Davi'],
    correta: 0,
    explicacao: 'A mãe de Moisés confiou em Deus, e a princesa do Egito cuidou dele!',
    versiculo: 'Êxodo 2:3-6'
  },
  {
    pergunta: 'Quem ganhou do pai uma túnica linda cheia de cores?',
    opcoes: ['Noé', 'José', 'Pedro', 'Elias'],
    correta: 1,
    explicacao: 'Jacó amava muito José e lhe deu uma túnica colorida especial!',
    versiculo: 'Gênesis 37:3'
  },
  {
    pergunta: 'O que Deus colocou no céu como sinal de promessa depois do dilúvio?',
    opcoes: ['Um cometa', 'Um arco-íris', 'Uma nuvem roxa', 'Duas luas'],
    correta: 1,
    explicacao: 'O arco-íris lembra o cuidado e a aliança fiel de Deus com a Terra!',
    versiculo: 'Gênesis 9:13'
  },
  {
    pergunta: 'Com quantos pães e peixinhos Jesus alimentou uma grande multidão?',
    opcoes: ['2 pães e 5 peixes', '5 pães e 2 peixinhos', '10 pães e 1 peixe', '3 pães e 3 peixes'],
    correta: 1,
    explicacao: 'Um menino compartilhou seu lanche e Jesus multiplicou para milhares de pessoas!',
    versiculo: 'João 6:9-11'
  },
  {
    pergunta: 'Quem subiu em uma árvore baixinha para conseguir ver Jesus passar?',
    opcoes: ['Zaqueu', 'Lázaro', 'Tomé', 'Barnabé'],
    correta: 0,
    explicacao: 'Zaqueu era baixinho, subiu na árvore e Jesus foi visitar a casa dele!',
    versiculo: 'Lucas 19:4-5'
  },
  {
    pergunta: 'Qual ave Noé soltou e ela voltou trazendo um raminho de oliveira?',
    opcoes: ['Águia', 'Pomba', 'Coruja', 'Pardal'],
    correta: 1,
    explicacao: 'A pomba trouxe o raminho mostrando que as águas estavam baixando!',
    versiculo: 'Gênesis 8:11'
  },
  {
    pergunta: 'Quem acalmou a tempestade no mar apenas dizendo "Acalma-te, emudece"?',
    opcoes: ['Pedro', 'Jesus', 'João', 'Moisés'],
    correta: 1,
    explicacao: 'Até o vento e o mar obedecem à voz poderosa de Jesus!',
    versiculo: 'Marcos 4:39'
  },
  {
    pergunta: 'Quem marchou ao redor das muralhas de Jericó tocando trombetas?',
    opcoes: ['Josué e o povo de Israel', 'Sansão', 'Jonas', 'Salomão'],
    correta: 0,
    explicacao: 'Eles obedeceram a Deus, deram as voltas e as muralhas caíram!',
    versiculo: 'Josué 6:20'
  },
  {
    pergunta: 'O que Jesus disse quando tentaram impedir as crianças de chegar perto dEle?',
    opcoes: ['Voltem amanhã', 'Deixai vir a mim os pequeninos', 'Fiquem longe', 'Apenas adultos podem vir'],
    correta: 1,
    explicacao: 'Jesus ama as crianças e disse que delas é o Reino dos Céus!',
    versiculo: 'Mateus 19:14'
  },
  {
    pergunta: 'Qual menino ouviu Deus chamar seu nome à noite no templo?',
    opcoes: ['Samuel', 'Davi', 'José', 'Daniel'],
    correta: 0,
    explicacao: 'Samuel respondeu prontamente: "Fala, Senhor, porque o teu servo ouve!"',
    versiculo: '1 Samuel 3:10'
  },
  {
    pergunta: 'Quem teve uma força incrível dada por Deus para proteger Israel?',
    opcoes: ['Sansão', 'Zaqueu', 'Jonas', 'Ló'],
    correta: 0,
    explicacao: 'Deus concedeu a Sansão uma força extraordinária desde pequeno!',
    versiculo: 'Juízes 14:6'
  },
  {
    pergunta: 'Quem guiou os magos do Oriente até o lugar onde o menino Jesus estava?',
    opcoes: ['Um mapa antigo', 'Uma estrela brilhante', 'Um barco', 'Um camelo falante'],
    correta: 1,
    explicacao: 'Eles seguiram a estrela no céu com grande alegria para adorar Jesus!',
    versiculo: 'Mateus 2:9-10'
  }
];
