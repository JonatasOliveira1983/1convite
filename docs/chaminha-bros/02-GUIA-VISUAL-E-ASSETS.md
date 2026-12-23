# Chaminha Bros. — Guia Visual, Style Lock e Gabaritos de Assets

> Este documento é a fonte oficial da direção de arte do **Chaminha Bros.**. Toda nova ilustração, sprite, cenário ou ícone do jogo deve seguir rigorosamente este padrão para manter unidade visual entre personagens-chama, humanos estilizados, inimigos e cenários.

---

## 1. Direção de Arte (*Style Lock*)
- **Estilo:** **2D HD Cartoon / Ilustrado Moderno** (inspiração na expressividade e clareza de *Super Mario Bros. Wonder* e *Rayman Legends*, adaptado para a identidade limpa do 1Convite).
- **Traço e Sombreado:** contornos suaves e limpos em tom escuro quente (nunca preto chapado duro), cel-shading suave com iluminação quente dourada e alto contraste legível em telas pequenas (celulares) e monitores desktop.
- **Proporções:** semi-chibi heroico (~2,5 a 3 cabeças para Chaminha e Brasinha; ~4 a 4,5 cabeças estilizadas para a Princesa Lívia), com silhuetas imediatamente reconhecíveis mesmo em 48×48 px no gameplay.
- **Regras da UI:** 100% ícones SVG inline (zero emojis soltos), suporte a temas Claro e Escuro no shell do `ArcadeHub`, alvos de toque confortáveis no mobile.

---

## 2. Paleta Oficial do Jogo (1Convite)
| Função | Cor | Hex |
|---|---|---|
| **Chaminha / Ação Principal** | Laranja Chama | `#F97316` |
| **Núcleo da Chama / Brilho** | Amarelo Luz | `#FFE566` |
| **Brasinha / Reino / Vida** | Verde Esmeralda | `#10B981` |
| **Ouro / Moedas / Coroa Lívia** | Dourado Talentos | `#EAB308` |
| **Vestido Princesa Lívia** | Marfim / Pêssego Suave | `#FFF7ED` / `#FDBA74` |
| **Fundo Dark / Contraste** | Grafite Profundo | `#09090B` |
| **Superfície UI / Cards** | Zinco Escuro | `#18181B` |

---

## 3. Catálogo de Gabaritos (*Character Sheets*) e Status de Aprovação

### Lote 1 — Trio Principal (Prioridade Atual)
| Asset | Arquivo | Conteúdo do Gabarito | Status |
|---|---|---|---|
| **Chaminha (Base / Super)** | `docs/chaminha-bros/gabaritos/gabarito-chaminha.jpg` | Turnaround (frente, 3/4, perfil, costas) + poses + expressões | Aprovado |
| **Chaminha — 9 Formas** | `docs/chaminha-bros/gabaritos/gabarito-chaminha-formas.jpg` | Escala comparativa: Pequeno Chaminha, Super Chaminha, Palavra Viva, Asas de Águia, Armadura de Deus, Rocha Inabalável, Manto das Águas, Guerreiro da Fé, Coluna de Fogo | Aprovado |
| **Brasinha (Base / Super)** | `docs/chaminha-bros/gabaritos/gabarito-brasinha.jpg` | Turnaround (frente, 3/4, perfil, costas) + poses + expressões — chama Verde Esmeralda `#10B981` | Aprovado |
| **Brasinha — 9 Formas** | `docs/chaminha-bros/gabaritos/gabarito-brasinha-formas.jpg` | Escala comparativa: Pequeno Brasinha, Super Brasinha + todas as 7 transformações em Verde Esmeralda `#10B981` | Aprovado |
| **Princesa Lívia (Base / Super)** | `docs/chaminha-bros/gabaritos/gabarito-princesa-livia.jpg` | Turnaround (frente, 3/4, perfil, costas) + expressões (sorrindo, segurando Carta de Encorajamento, acenando, preocupada) — cabelos castanhos, estilo princesa clássica 1Convite | Aprovado |
| **Princesa Lívia — 9 Formas** | `docs/chaminha-bros/gabaritos/gabarito-princesa-livia-formas.jpg` | Escala comparativa: Pequena Lívia, Super Lívia + todas as 7 transformações (Palavra Viva, Asas de Águia, Armadura de Deus, Rocha Inabalável, Manto das Águas, Guerreira da Fé, Coluna de Fogo) | Aprovado |

### Lote 2 — Aliado, Chefes, Inimigos, Itens e Cenário do Mundo 1
| Asset | Arquivo | Descrição | Status |
|---|---|---|---|
| **Aliado e Chefes M1** | `docs/chaminha-bros/gabaritos/gabarito-aliado-e-chefes-m1.jpg` | Mensageiro da Tenda da Sabedoria, Sentinela da Muralha (Mini-Fortaleza) e Medo (Sombra do Mundo 1) | Aprovado |
| **Inimigos Comuns M1** | `docs/chaminha-bros/gabaritos/gabarito-inimigos-m1.jpg` | Fagulha Apagada, Carapaça de Cinza, Planta de Espinho e Pedra de Tropeço (com estados secundários) | Aprovado |
| **Power-Ups & Itens** | `docs/chaminha-bros/gabaritos/gabarito-itens-powerups.jpg` | Todos os 12 itens oficiais: Pão da Vida, Palavra Viva, Asas de Águia, Armadura de Deus, Manto das Águas, Martelo da Fé, Coluna de Fogo, ChaminhaCoin, Asa Plena, Nuvem de Glória, Harpa de Davi e Trombeta de Jericó | Aprovado |
| **Cenário & Mapa M1** | `docs/chaminha-bros/gabaritos/gabarito-cenario-eden.jpg` | Cenário em paralaxe (Fase 1-1), tileset/blocos e prévia do Mapa de Tabuleiro do Jardim do Éden | Aprovado |

### Lote 3 — Expansão (Mundos 2 a 8)
- Demais 6 Sombras (**Ansiedade, Tristeza, Dúvida, Orgulho, Desânimo, Ira**) + **Sombra Suprema**.
- Tilesets e mapas temáticos dos Mundos 2 a 8.

---

## 4. Pipeline de Otimização para Web & Mobile (Capacitor)
- **Gabaritos de referência:** mantidos em alta resolução em `docs/chaminha-bros/gabaritos/` (não entram no bundle final do frontend).
- **Sprites e fundos em produção:** exportados em `.webp` (ou `.png` com transparência otimizada) dentro de `frontend/src/assets/arcade/chaminha-bros/`, mantendo cada spritesheet leve (`< 250 KB`) para carregamento instantâneo em 4G e APK Android.

---
*1Convite — Conectando vidas ao propósito eterno • https://1convite.com.br*
