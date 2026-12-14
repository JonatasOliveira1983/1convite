# ARQUITETURA CANÔNICA DO SISTEMA 1CONVITE (`v3.5.0`)

> Documento canônico de arquitetura de software, topologia de nuvem, segurança Cloudflare, pagamentos Asaas em Produção, protocolo MCP/RAG e módulos do ecossistema.
> Atualizado em: 2026-12-14 (`v3.5.0`).

---

## 1. Visão Geral e Ecossistema

O **1Convite (`v3.5.0`)** é uma plataforma completa de edificação cristã diária, estudo bíblico, saúde física e multiplicação do Reino, operando na Web (Desktop e Mobile PWA) e em aplicativo nativo Android (Capacitor 8).

### Camada Modular de Hooks no Frontend (`frontend/src/hooks/`)
- `useAuth.js`: sessão, login/logout, permissões VIP/Admin (`hasModuleAccess`), `entitlements`, gênero e avatar com fallback padrão.
- `useTheme.js`: temas de cor (`orange`, `blue`, `green`, `purple`, `sepia`), modo claro/escuro e escala tipográfica configurável.
- `useGamificacao.jsx`: saldo de Chaminhas, itens da Lojinha, mentores desbloqueados e componentes visuais (`ChaminhaFixo`, `ChaminhaVideo`, `ChaminhaCoin`, `RewardPopup`).
- `useUserProgress.js`: estado unificado de progresso para Bíblia Sagrada, Trilhas de Crescimento, Café com Deus, IDE Boas Notícias e Mulher Virtuosa, preservando fonte única de sincronização com Turso Cloud (sem `useEffect`s duplicados).

### Memória Persistente Unificada por Usuário (`tb_usuario_estado_modulos`)
- Todo o progresso de uso é isolado por `user_contact` no Turso Cloud via `/api/v1/usuario/progresso` (e exposto para agentes pela ferramenta MCP `get_user_progress`):
  - `biblia`: capítulos lidos/ouvidos por livro, último livro/capítulo aberto e marcação em lote por livro.
  - `ide_estudos`: aulas concluídas (28 lições), anotações e progresso do podcast.
  - `cafe_com_deus`: dias concluídos (365 dias).
  - `trilha`: plano (`12m`/`18m`), dia atual, sequência (*streak*) e dias concluídos.
  - `mulher_virtuosa`: hábitos diários e plano de leitura.

### Módulos Principais do Aplicativo (`/app`)
1. **IDE Boas Notícias — Identidade, Destino e Eternidade (28 Aulas):**
   - Curso bíblico completo de Gênesis ao Apocalipse em 4 Blocos (`IdeEstudosView.jsx`), liberado para todos os usuários ativos (assinantes e convidados).
   - **Podcast IDE Boas Notícias (Pedro & Lívia):** Player integrado no topo da aula com **27 episódios gravados em MP3** (`gemini-2.5-flash-preview-tts`, vozes `Orus` para Pedro e `Aoede` para Lívia), controle de velocidade e progresso.
   - **Guia de Estudos & PDF Multi-páginas:** Imagem horizontal temática única por aula, guia em lista vertical corrida, **Perguntas & Respostas com respostas destacadas em vermelho**, Campo de Anotações Pessoais (`Meu Diário`), Quiz, **PDF editorial A4** (1 a 3 folhas), Certificado e aba separada **Igrejas & Batismo** (GPS + OpenStreetMap + Igreja Marco Zero).
2. **Bíblia Sagrada (ACF Offline/Online):** 31.106 versículos com navegação rápida mobile (barra de Livro, Capítulo e Versículo com busca e filtro AT/NT em ícones 100% SVG), paisagens sonoras simultâneas (Chuva, Ondas, Piano), destaques e anotações.
   - **API de Narração em Áudio:** Fonte primária oficial por capítulo via `https://beblia.bible/BibleAudio/portuguese/{livro}/{capitulo_000}.mp3` (HTTPS padrão `443`; **não usar porta `:81`**, desativada pela fonte), servida pelo proxy `/api/v1/biblia/audio/:abrev/:capitulo` e `/api/v1/biblia/audio-stream/:book/:chapter.mp3` (`streamHttpsWithRedirects`), com fallback automático para **LibriVox / Internet Archive** (`archive.org`) e áudio instrumental `/piano.mp3` no frontend.
   - **Verificação de Saúde da API de Áudio:** Caso a narração caia para o fallback, validar com `HEAD https://beblia.bible/BibleAudio/portuguese/genesis/001.mp3` se o domínio/porta da Beblia mudou e atualizar `backend/src/index.js`.
3. **Café com Deus (365 Dias), Desafio do Dia & Trilha 30 Dias:** Meditações guiadas, reflexões diárias e sistema de **Chaminhas** (`tb_gamificacao` e `tb_trilhas_usuarios` isolados por `user_contact`).
4. **TemploFit (Corpo & Treino):**
   - **Jornada TemploFit • 6 Meses em Casa** (30 sessões diárias sem equipamentos em `homeJourney6Months.json`).
   - **19 Programas Oficiais OpenGym** (`openGymRoutines.json`) e catálogo com mais de 5.600 exercícios 3D/GIF.
   - **Mapa de Calor Anual**, **Gráfico de Peso Corporal**, **Recorde Pessoal (PR)**, **Troca Rápida de Exercício** e **Reset de Registros** no Turso.
5. **Convites VIP (Controle, Voucher de Luxo & Multiplicação do Reino):**
   - Bloco dedicado no Dashboard e aba exclusiva **Convites VIP** (`ConvitesVipView.jsx`), incluindo emissor gratuito exclusivo para o ADM.
   - **Voucher Vertical de Luxo** (Cormorant Garamond + Montserrat, fundo rajado dourado, dedicatória personalizada, versículo, QR Code local via `qrcode` e guia em 3 passos) e validade dinâmica (`180` / `365` dias).
   - **Compartilhamento Rico:** envio com **imagem PNG anexada** no WhatsApp Mobile (`navigator.share`) ou **auto-cópia para Ctrl+V** no WhatsApp Web, além de exportação em **PDF** e **PNG**.
   - **Pacotes Especiais & Avulso (90 dias / 3 meses cada):** Compra avulsa (`R$ 7,00` cada) e 3 pacotes com desconto progressivo: **Pacote Sementeira** (10x / 5% OFF / `R$ 66,50`), **Pacote Colheita** (15x / 10% OFF / `R$ 94,50`) e **Pacote Embaixadores do Reino** (20x / 15% OFF / `R$ 119,00`). Travas ativas: 1 resgate de Convite VIP por conta convidada e bloqueio de auto-resgate.
6. **Biblioteca do Pregador:** 21 Esboços Prontos, 20 Estudos Bíblicos, 16 Estudos de Teologia Sistemática, 21 Mapas/Locais Bíblicos e Criador de Sermões (`tb_pregador_esbocos`).
7. **Planner da Mulher Virtuosa:** Planner diário, 15 Devocionais Femininos, Caderno de Orações (`tb_mulher_virtuosa`), Plano de Leitura e Hábitos de Provérbios 31.
8. **Coleção 5 E-books Premium:** Leitura integrada e download direto em PDF (`/api/v1/download-ebook/:fileName`).
9. **Jogos & Kids — Arcade Bíblico Unificado (`ArcadeHub.jsx` + `TrilhaDaLuzGame.jsx`):**
   - Acessível pelo menu lateral (`Jogos & Kids`) e pelo card vibrante do **Chaminha** na Home, carregado via *lazy loading*.
   - **Jogo Destaque — Chaminha: Trilha da Luz:** Motor Canvas 2D 60fps com 5 fases temáticas (*Jardim do Éden, Deserto do Sinai, Muros de Jericó, Mar da Galileia, Cidade de Ouro*), mapa visual de evolução com o Chaminha, IA FSM para 4 Sombras 3D cartoon, trilha sonora dinâmica em Web Audio API (acelera no Modo Luz Plena), controle arcade tátil + swipe com *input buffering*, e 3 upgrades (*Chama Veloz*, *Luz Plena*, *Escudo de Fé*) usando Chaminhas.
   - **6 Jogos Unificados:** Quiz Bíblico, Caça-Palavras (com seleção por arraste), Quem Sou Eu?, Forca Bíblica (ilustração SVG + teclado físico), Jogo da Memória (3 níveis + verso oficial colecionável) e 1Convite Kids (16 histórias infantis), com efeitos Web Audio, sistema de estrelas (1–3★), Bônus Diário (+20 Chaminhas) e assets 3D otimizados em `frontend/src/assets/arcade/`.
10. **Mentores Bíblicos (LAYA Engine + RAG BM25), Studio de Cards, Lojinha do Reino e Papéis de Parede 4K.**
10. **Navegação Unificada, Design System Unslop, PWA & Performance:**
    - **Menu Lateral Unificado Retrátil (`☰`):** Barra inferior mobile removida; toda a navegação (Desktop, Mobile e Android) fica centralizada em um único Menu Lateral retrátil/drawer com controle único de **Modo Claro / Modo Escuro**, **Painel ADM**, **Sair da Conta** e exibição da versão atual (`v3.5.0`) no rodapé do menu e na aba **Configurações → Versão & Atualização**.
    - Tela de carregamento (`ChamaLoader`) com fundo branco sólido no Modo Claro e auto-recuperação automática de chunks (`vite:preloadError`).
    - PWA `manifest.json` (`v3.3`) com `start_url: "/app"`, ícones `maskable` e Splash nativa Android (`styles.xml` + `capacitor.config.json`) em `#070A10` eliminando tela branca na abertura.

---

## 2. Topologia de Infraestrutura e Segurança Cloudflare

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CLIENTES E INTERFACES                              │
│   • Aplicativo Android Nativo (Capacitor 8 / Splash #070A10)                │
│   • Aplicação Web PWA Desktop & Mobile (https://1convite.com.br/app)        │
│   • Agentes Externos via MCP (Model Context Protocol v2024-11-05)           │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ HTTPS / TLS 1.3
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                  BORDA E SEGURANÇA (CLOUDFLARE PAGES + FUNCTIONS)           │
│  • Hardening HTTP via _headers (HSTS, nosniff, X-Frame-Options, Referrer)   │
│  • Proxy Functions (/api/*, /blog/*, /download-wallpaper/*)                 │
│  • Landing Page de Vendas + Checkout Asaas Produção (PIX / Cartão / Upsell) │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ REST API (CORS + Rate Limiting)
┌──────────────────────────────────────▼──────────────────────────────────────┐
│               CAMADA DE SERVIÇOS E API (RENDER / EXPRESS 5)                 │
│  • Rate Limiting por IP em /auth, /pagamentos/checkout e /admin             │
│  • Asaas Produção (api.asaas.com/v3) + Lock por paymentId + Webhook         │
│  • Resend com fila sequencial anti-429 e templates transacionais neutros    │
│  • Painel ADM Mestre (Usuários, Vendas Asaas, Pipeline 8 Etapas e Saúde)    │
│  • Servidor MCP (v3.2.0) + Motor RAG BM25 (Bíblia + Acervo do Reino)        │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ LibSQL Protocol
┌──────────────────────────────────────▼──────────────────────────────────────┐
│              BANCO DE DADOS DISTRIBUÍDO (TURSO LIBSQL CLOUD)                │
│  • tb_biblia, tb_acessos_usuarios (com avatar/genero/entitlements por conta)│
│  • tb_vouchers (owner_email + redeemed_by_*), tb_pagamentos_asaas           │
│  • tb_gamificacao, tb_trilhas_usuarios, tb_mulher_virtuosa, tb_pregador_*   │
│  • tb_templofit_sessoes, tb_templofit_metricas, tb_templofit_rotinas_custom │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Autenticação, Controle de Acesso e Painel ADM Integrado

- **Acesso Fechado no `/app` (`LoginPage.jsx` + `/api/v1/auth/login`):**
  - Não há entrada gratuita aberta na tela de login. O acesso exige **e-mail e senha de assinatura ativa** ou **ativação com Código de Convite VIP** (válido por 180 dias).
  - Contas marcadas como `blocked = 1` são bloqueadas imediatamente no `/auth/login` e no `/auth/me`.
  - O botão **"Não tenho acesso • Adquirir um Pacote →"** redireciona para a página oficial de vendas (`/`) com rolagem automática até `#planos`.
  - **Sair da Conta (Logout):** Disponível no menu lateral Desktop, no menu inferior Mobile e na aba **Minha Conta**.
- **Painel ADM Integrado (`AdminPanel.jsx`):**
  - Acessível pelo link exclusivo **Painel ADM** no menu lateral (visível apenas para `jonatasprojetos2013@gmail.com`) integrado dentro da interface do sistema.
  - Autenticação administrativa protegida via header `x-admin-email` e persistência do perfil/avatar Admin em `tb_acessos_usuarios`.
  - **Controles de Usuários & Planos:** Filtro (`Todos`, `VIP`, `Gratuitos`, `Bloqueados`), visualização de senha com botão de copiar credenciais, edição de senha, bloqueio/desbloqueio imediato, ativação/desativação por módulo (`ebooks`, `mulher_virtuosa`, `pregador`), presente de `+N` Convites VIP, exclusão de usuário de teste e **Exportar CSV** (Usuários e Vendas Asaas).
  - **Limpeza Pré-Lançamento (`/api/v1/admin/reset-testes`):** Botões na aba **Funil & Saúde** para limpar vendas de teste, usuários/vouchers de teste ou ambos, preservando a conta Admin e os códigos base (`REINO6M`, `VIP2026`, `FAMILIA1C`).
- **Funil Comercial Asaas Produção:** Assinatura Mensal (`R$ 9,90/mês` + 1 Convite VIP de 90 dias), Plano Anual VIP Reino (`R$ 97/ano` + 3 Convites VIP de 180 dias), Order Bump (5 E-books R\$ 9,90), Upsell Combo (R\$ 29,90), Downsells (R\$ 17,90) e Pacotes de Convites VIP 90 dias (Avulso R\$ 7,00, Sementeira R\$ 66,50, Colheita R\$ 94,50, Embaixadores R\$ 119,00).
- **Pipeline de E-mails (Resend):** 8 etapas monitoradas com fila sequencial (`650ms` + retry em `429`) e textos transacionais otimizados para entrega na caixa Principal.

---

## 4. Governança Agêntica: MCP, RAG, Fine-Tuning & OpenViking

- **MCP (`backend/src/services/mcpServer.js`):** Versão `3.3.0` com catálogo completo incluindo `search_ide_lessons` (28 aulas do **IDE Boas Notícias**), planos Asaas, ofertas de funil e pacotes de Convites VIP.
- **RAG (`backend/src/services/ragService.js`):** Motor BM25 Okapi + normalização Unicode NFKD indexando 31.106 versículos bíblicos, dicionário teológico e acervo do ecossistema (incluindo os 4 blocos do **IDE Boas Notícias**).
- **Fine-Tuning (`tools/tuning/export_laya_dataset.js`):** Exporta dataset JSONL no formato ChatML/Unsloth incluindo **IDE Boas Notícias**, mentores, TemploFit, Mulher Virtuosa, Pregador e Convites VIP.
- **OpenViking (`tools/openviking/`):** Base hierárquica L0/L1/L2 versionada na `v3.3.0`.
