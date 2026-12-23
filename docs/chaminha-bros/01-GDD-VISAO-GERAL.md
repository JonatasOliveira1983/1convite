# Chaminha Bros. — Game Design Document (GDD)

> **Projeto:** 1Convite — Módulo Arcade (`ArcadeHub`)  
> **Inspiração de Mecânica:** *Super Mario Bros. 3* (plataforma 2D lateral + mapa de mundos estilo tabuleiro + inventário de power-ups + barra de impulso/voo)  
> **Público:** Cristãos, jovens, famílias e crianças usuárias do super app 1Convite (Web + Android/Capacitor)  
> **Tom da Marca:** Acolhedor, inspirador, alegre, heroico e fiel aos valores bíblicos do 1Convite (sem medo, condenação ou jargões vazios).

---

## 1. Premissa e História

Os **8 Reinos da Luz** sempre foram iluminados pelos **Faróis da Palavra**, guardados por mentores e pela **Princesa Lívia**. Porém, as **7 Sombras** (Medo, Ansiedade, Tristeza, Dúvida, Orgulho, Desânimo e Ira), lideradas pela **Sombra Suprema**, apagaram os faróis de cada território e aprisionaram a **Princesa Lívia** na fortaleza do **Vale da Sombra**.

Os irmãos **Chaminha** e **Brasinha** partem em uma jornada épica pelos 8 mundos bíblicos para atravessar as fases, reacender os Faróis da Palavra, derrotar as 7 Sombras, receber as **Cartas de Encorajamento** enviadas pela Princesa Lívia ao final de cada mundo e, por fim, resgatá-la para restaurar a Luz Plena no Reino!

---

## 2. Elenco de Personagens

### 2.1 Trio Principal (Identidade Exclusiva *Chaminha Bros.*)
| Personagem | Papel (Ref. SMB3) | Perfil & Física | Visual & Paleta |
|---|---|---|---|
| **Chaminha** | Herói Principal (Mario) | Equilibrado em velocidade, tração e altura de pulo. Ideal para todos os estilos. | Chama **Laranja `#F97316`** com núcleo dourado `#FFE566`, olhos expressivos, luvas brancas, botinhas de aventura e faixa/cinto dourado. |
| **Brasinha** | Irmão / 2º Jogável (Luigi) | Mais alto/esguio; **pulo ~12% mais alto** e queda levemente mais suave (ótimo para plataformas altas e segredos). | Chama **Verde Esmeralda `#10B981`** com núcleo menta/dourado, luvas brancas, botinhas combinando e lenço aventureiro. |
| **Princesa Lívia** | 3ª Herói Jogável & Princesa do Reino | **Jogável!** Habilidade especial de **flutuar suavemente por ~1s no ar** (ideal para precisão e iniciantes). Quando o jogador joga com Chaminha ou Brasinha, ela também envia as **Cartas de Encorajamento** ao fim de cada mundo. | Humana estilizada (proporção cartoon HD coesa com o jogo), **cabelos castanhos longos e ondulados**, coroa dourada com emblema de chama/esmeralda e vestido elegante marfim/dourado com detalhes em pêssego-laranja e esmeralda. |

### 2.2 Aliados e NPCs
- **Mensageiro da Tenda (Ajudante / LAYA):** Recebe o jogador nas **Tendas da Sabedoria** (*Toad Houses*) espalhadas pelo mapa, oferecendo 3 baús misteriosos com power-ups e itens de mapa.

### 2.3 Antagonistas (Chefes e Subchefes)
- **As 7 Sombras (Chefes dos Mundos 1 a 7 — ref. Koopalings):**
  1. **Medo** (Mundo 1 — Jardim do Éden) — avança em investidas diretas.
  2. **Ansiedade** (Mundo 2 — Deserto do Sinai) — rápida e imprevisível, salta entre dunas.
  3. **Tristeza** (Mundo 3 — Mar da Galileia) — cria ondas pesadas e nuvens de chuva.
  4. **Dúvida** (Mundo 4 — Vale de Elá) — alterna entre avançar e recuar com ilusões.
  5. **Orgulho** (Mundo 5 — Escada de Jacó) — ataca do alto com rajadas de vento.
  6. **Desânimo** (Mundo 6 — Montes do Hermom) — cria blocos de gelo e retarda o ritmo.
  7. **Ira** (Mundo 7 — Muros de Jericó) — dispara faíscas pesadas em corredores estreitos.
- **Sentinela da Muralha (Chefe de Mini-Fortaleza — ref. Boom Boom):** Golem de pedra/ferro que guarda os portões intermediários dos mundos. Ao ser vencido, abre os cadeados/atalhos no mapa.
- **Sombra Suprema (Chefe Final do Mundo 8 — ref. Bowser):** Enfrentado na fortaleza final do Vale da Sombra para libertar a Princesa Lívia.

### 2.4 Inimigos Comuns (Base do Mundo 1 e Expansões)
- **Fagulha Apagada** *(Goomba)*: caminha em linha reta, derrotada com 1 pulo por cima.
- **Carapaça de Cinza** *(Koopa Troopa)*: ao pisar, recolhe-se e pode ser chutada para derrubar outros inimigos e abrir blocos.
- **Planta de Espinho** *(Piranha Plant)*: emerge de portais/troncos em ritmo previsível.
- **Pedra de Tropeço** *(Thwomp)*: despenca do teto nas mini-fortalezas quando o jogador se aproxima.
- **Névoa Tímida** *(Boo)*: persegue quando você está de costas e para quando você olha para ela.
- **Sol Escaldante** *(Angry Sun — Mundo 2)*: mergulha periodicamente no deserto.

---

## 3. Mecânicas Centrais (Física & Gameplay)

### 3.1 Controles (Mobile-First + Desktop)
- **Mobile (Touch):** D-Pad / analógico à esquerda + botões **Pular (A)** e **Correr / Poder (B)** à direita, com zonas de toque amplas (`>= 56px`), respeitando safe-area e sem conflitar com o `.mobile-menu-fab`.
- **Desktop (Teclado & Gamepad):** Setas ou `WASD` (mover/agachar/entrar em portais), `Espaço`/`Z`/`W` (pular — altura proporcional ao tempo pressionado), `Shift`/`X`/`J` (correr, carregar impulso e usar poder), `P`/`Esc` (pausa).

### 3.2 Física de Plataforma (Sensação Responsiva 60 FPS)
- **Pulo variável:** toque curto = pulo baixo; segurar = pulo alto.
- **Coyote Time (~90ms)** e **Jump Buffer (~100ms):** garantem sensação justa e responsiva especialmente no celular.
- **Barra de Impulso (*Barra de Fé / P-Meter*):** correr continuamente preenche 6 segmentos + emblema brilhante. No máximo, aumenta velocidade, altura do pulo e habilita **voo com as Asas de Águia**.
- **Objetivo de Fase (Portal da Luz):** ao final da fase, o jogador salta em um **Selo Rotativo** (Pão / Chama / Coroa) — juntar 3 selos concede vidas extras e bônus de `ChaminhaCoin`.

### 3.3 Mapa de Mundos Estilo Tabuleiro (Overworld)
- Caminhos conectados por **nós (tiles)**:
  - **Fases numeradas (1-1, 1-2, 1-3...):** marcadas com o ícone do Chaminha/Brasinha após concluídas.
  - **Mini-Fortaleza:** abre cadeados e atalhos no mapa ao derrotar o Sentinela da Muralha.
  - **Tenda da Sabedoria (*Toad House*):** escolha 1 de 3 baús com power-ups/itens para o inventário.
  - **Painel de Memória / Sorte (*Spade Panel*):** minigame rápido de alinhamento/memória para ganhar vidas e moedas.
  - **Barca / Carruagem das Sombras (*Airship*):** fase final autoscroll de cada mundo, culminando na batalha contra a Sombra regente.
- **Inventário no Mapa:** armazena até 24 itens; o jogador pode equipar um power-up *antes* de entrar na fase ou usar itens de mapa diretamente no tabuleiro.

---

## 4. Power-Ups, As 9 Formas Oficiais e Itens de Mapa

### 4.1 As 9 Formas Oficiais (Fiel ao *Super Mario Bros. 3*)
Todos os 3 personagens jogáveis (**Chaminha**, **Brasinha** e **Princesa Lívia**) possuem exatamente 9 estados/formas distintas de gameplay e visual:

| # | Forma no SMB3 | Forma no *Chaminha Bros.* | Power-Up / Gatilho | Efeito Visual e de Gameplay |
|---|---|---|---|---|
| 1 | **Small** | **Pequeno(a) Chaminha / Brasinha / Lívia** | Estado inicial / após dano | Menor (~1 bloco de altura), compacto, não quebra blocos de tijolo; perde vida se sofrer dano. |
| 2 | **Super** | **Super Chaminha / Brasinha / Lívia** | **Pão da Vida** *(Super Mushroom)* | Cresce (~2 blocos de altura), mais forte, quebra blocos de tijolo e aguenta 1 golpe extra. |
| 3 | **Fire** | **Palavra Viva** | **Palavra Viva** *(Fire Flower)* | Chama branco-dourada intensa; dispara fagulhas luminosas quicantes que derrotam inimigos à distância. |
| 4 | **Raccoon** | **Asas de Águia** *(Isaías 40:31)* | **Asas de Águia** *(Super Leaf)* | Ganha asas douradas de águia; ataque giratório de luz, planagem na queda e **voo completo** com a Barra de Impulso cheia. |
| 5 | **Tanooki** | **Armadura de Deus** *(Efésios 6)* | **Armadura de Deus** *(Tanooki Suit)* | Veste armadura dourada leve + asas (todas as habilidades de voo) e pode ativar a forma Rocha Inabalável. |
| 6 | **Statue** | **Rocha Inabalável** | Agachar + B na Armadura de Deus | Vira estátua/escudo dourado-pedra invencível por instantes; ao cair sobre inimigos, derrota até adversários resistentes. |
| 7 | **Frog** | **Manto das Águas** | **Manto das Águas** *(Frog Suit)* | Traje azul-turquesa aquático; nado ágil em 8 direções e controle total em fases aquáticas (Mundo 3). |
| 8 | **Hammer** | **Guerreiro da Fé** | **Elmo / Martelo da Fé** *(Hammer Suit)* | Capacete e escudo pesado; arremessa martelos de luz em arco e bloqueia projéteis ao agachar. |
| 9 | **Invincible** | **Coluna de Fogo** | **Coluna de Fogo** *(Super Star)* | Aura dourado-celeste cintilante temporária; invencibilidade total e velocidade aumentada. |

### 4.2 Itens Exclusivos do Mapa
- **Asa Plena** *(P-Wing)*: voo liberado durante toda a próxima fase.
- **Nuvem de Glória** *(Lakitu's Cloud)*: permite pular uma fase normal no mapa.
- **Harpa de Davi** *(Music Box)*: acalma patrulhas móveis no mapa.
- **Trombeta de Jericó** *(Hammer)*: derruba barreiras de pedra que bloqueiam atalhos secretos no mapa.

---

## 5. Estrutura dos 8 Mundos Bíblicos

| # | Mundo | Ref. SMB3 | Tema & Mecânica Destaque | Chefe (Sombra) |
|---|---|---|---|---|
| 1 | **Jardim do Éden** | Grass Land | Colinas verdes, pontes, introdução aos poderes e segredos. | **Medo** |
| 2 | **Deserto do Sinai** | Desert Land | Dunas, areia movediça, pirâmides/tendas e Sol Escaldante. | **Ansiedade** |
| 3 | **Mar da Galileia** | Water Land | Travessias de barco, fases submersas e Manto das Águas. | **Tristeza** |
| 4 | **Vale de Elá** | Giant Land | Cenário, blocos e inimigos em escala gigante (Davi & Golias). | **Dúvida** |
| 5 | **Escada de Jacó** | Sky Land | Torres verticais, nuvens móveis e plataformas aéreas. | **Orgulho** |
| 6 | **Montes do Hermom** | Ice Land | Picos nevados, piso escorregadio e blocos congelados. | **Desânimo** |
| 7 | **Muros de Jericó** | Pipe Land | Labirinto de passagens, portais conectados e muralhas. | **Ira** |
| 8 | **Vale da Sombra** | Dark Land | Comboio de carruagens, fortaleza final e resgate da Princesa Lívia. | **Sombra Suprema** |

---

## 6. Escopo da 1ª Entrega (MVP Completo — Mundo 1)
1. **Arquitetura de dados e engine preparada para os 8 mundos** (mapas em JSON/JS declarativos).
2. **Mundo 1 — Jardim do Éden 100% jogável:**
   - Mapa interativo estilo tabuleiro com seleção de personagem (**Chaminha** ou **Brasinha**).
   - **4 fases principais** (1-1 a 1-4) com blocos `?`, moedas, segredos, canos/portais e barra de impulso.
   - **1 Mini-Fortaleza** com o **Sentinela da Muralha** (desbloqueia portão no mapa).
   - **1 Tenda da Sabedoria** (3 baús) + **1 Painel de Minigame** (ganhar vidas/moedas).
   - **1 Fase Final da Barca das Sombras** (autoscroll) + batalha contra **Medo** + **Carta da Princesa Lívia**!
3. **4 Power-ups ativos no MVP:** Pão da Vida, Palavra Viva, Asas de Águia e Coluna de Fogo (+ inventário no mapa).
4. **Integração total com o 1Convite:** `ChaminhaCoin`, save na nuvem (`/api/v1/usuario/progresso`) e Ranking online no `ArcadeHub`.

---
*1Convite — Conectando vidas ao propósito eterno • https://1convite.com.br*
