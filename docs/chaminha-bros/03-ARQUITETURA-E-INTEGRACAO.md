# Chaminha Bros. — Arquitetura Técnica, Integração e Plano de Recuperação

> Este documento garante que toda a equipe (e futuras sessões de desenvolvimento) saiba exatamente onde cada arquivo vive, como os dados são salvos e como diagnosticar/corrigir qualquer problema sem quebrar o restante do 1Convite.

---

## 1. Estrutura de Pastas Planejada (Frontend)

Seguindo exatamente o padrão bem-sucedido do `TrilhaDaLuz` dentro do `ArcadeHub`:

```text
frontend/src/components/Arcade/ChaminhaBros/
├── ChaminhaBrosGame.jsx        # Orquestrador de telas (Título, Mapa do Mundo, Fase, Tenda, Minigame, Carta da Lívia, Ranking)
├── ChaminhaBros.css            # Estilos mobile-first, HUD, controles touch e temas claro/escuro
├── engine/
│   ├── physics.js              # Gravidade, corrida, pulo variável, coyote time, jump buffer, barra de impulso (P-Meter)
│   ├── levelEngine.js          # Loop 60 FPS (fixed timestep), câmera suave, colisões AABB, inimigos, projéteis e partículas
│   ├── renderer.js             # Renderizador Canvas 2D HD (paralaxe, tiles, sprites animados, efeitos de luz)
│   └── inputController.js      # Unificação de Touch (D-Pad/Botões), Teclado (WASD/Setas) e Gamepad
├── overworld/
│   ├── WorldMapView.jsx        # Mapa estilo tabuleiro interativo, inventário de itens, seleção Chaminha/Brasinha
│   ├── WisdomTentModal.jsx     # Tenda da Sabedoria (3 baús)
│   └── BonusPanelModal.jsx     # Painel de Minigame (memória/alinhamento para vidas e moedas)
├── data/
│   ├── worldsConfig.js         # Definição dos 8 mundos (nós do mapa, cores, chefes, cartas da Princesa Lívia)
│   ├── world1Levels.js         # Layouts das fases 1-1, 1-2, 1-3, 1-4, Mini-Fortaleza e Barca do Medo
│   └── itemsConfig.js          # Catálogo de power-ups e itens de mapa
├── chaminhaBrosAudio.js        # Web Audio API (trilha alegre por mundo + SFX de pulo, moeda, power-up, voo, vitória)
└── chaminhaBrosProgress.js     # Save local + nuvem + integração com Ranking online
```

---

## 2. Integração com o Ecossistema 1Convite

### 2.1 Entrada no `ArcadeHub`
- Card/banner dedicado no `ArcadeHub.jsx` ao lado de **Chaminha: Trilha da Luz**, recebendo as props já existentes:
  - `darkMode`, `userCoins`, `setUserCoins`, `userEmail`, `userName`, `ChaminhaCoin`, `onBack`.
- **Importante (Z-Index & Mobile):** o contêiner em tela cheia do jogo deve respeitar a área segura e não ficar obstruído pelo `.mobile-menu-fab`.

### 2.2 Economia Unificada (`ChaminhaCoin`)
- Integração direta via `setUserCoins` / `handleEarnCoins` do hook `useGamificacao`:
  - **Coleta na fase:** cada 10 moedas douradas coletadas na fase = `+1 ChaminhaCoin` (creditado ao concluir a fase, evitando spam de requisições).
  - **Conclusão de fase normal:** `+15 ChaminhaCoins` (1ª vez) / `+5` (replay).
  - **Mini-Fortaleza:** `+25 ChaminhaCoins`.
  - **Chefe de Mundo (Barca das Sombras):** `+50 ChaminhaCoins` + Carta da Princesa Lívia.
  - **Bônus de Estrelas (1 a 3 estrelas por fase):** moedas extras ao completar sem perder vidas ou encontrando segredos.

### 2.3 Persistência Local + Nuvem
- **Chave local (isolada por conta):** `chaminha-bros-save-v1:<userEmail>` (fallback `guest`).
- **Sincronização na nuvem:** reutiliza a rota já existente no backend:
  - `GET /api/v1/usuario/progresso` e `POST /api/v1/usuario/progresso` com `modulo = 'chaminha_bros_save'`.
- **Estrutura do Save (`version: 1`):**
  ```json
  {
    "version": 1,
    "selectedHero": "chaminha",
    "unlockedWorld": 1,
    "lives": 5,
    "totalScore": 0,
    "worlds": {
      "1": {
        "clearedNodes": ["1-1"],
        "fortressCleared": false,
        "bossCleared": false,
        "usedTents": [],
        "usedPanels": []
      }
    },
    "inventory": ["pao_vida", "asas_aguia"]
  }
  ```

### 2.4 Ranking Online (Backend `backend/src/index.js`)
- Segue o mesmo padrão seguro já usado em `/api/v1/arcade/trilha-luz/*`:
  - `POST /api/v1/arcade/chaminha-bros/score` (validação de entrada, limite de pontuação plausível, upsert por `user_email`).
  - `GET /api/v1/arcade/chaminha-bros/ranking` (top jogadores por pontuação total, mundos concluídos e herói favorito).

---

## 3. Guia de Recuperação e Checklist de Qualidade

### Se algo der errado durante o desenvolvimento ou produção:
1. **Erro de build no Frontend:** rodar `npm run build` dentro de `frontend/` e conferir imports de assets (caminhos case-sensitive para Linux/Render).
2. **Erro de sintaxe no Backend:** rodar `node --check backend/src/index.js` antes de qualquer commit.
3. **Save corrompido no cliente:** a função `loadChaminhaBrosSave` deve sempre fazer merge defensivo com `getDefaultSave()` e validar `version`, nunca quebrando a tela.
4. **Performance / FPS baixo no celular:**
   - Usar `devicePixelRatio` limitado a `Math.min(window.devicePixelRatio || 1, 2)` no Canvas.
   - Fazer *frustum culling* (desenhar apenas tiles e inimigos visíveis na câmera).
   - Evitar criar objetos/gradientes pesados dentro do `requestAnimationFrame`.
5. **Controles travados no mobile:** sempre limpar estados de toque em `onTouchCancel`, `onPointerCancel` e `window.blur`, além de aplicar `touch-action: none` na área de controle.

---
*1Convite — Conectando vidas ao propósito eterno • https://1convite.com.br*
