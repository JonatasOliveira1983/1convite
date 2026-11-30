# Regras do Projeto

- **Sempre fale comigo em português do Brasil.**
- **Sempre use este repositório para fazer o push das alterações do sistema:** `https://github.com/spcompensa-glitch/1convite`

## Padrões de Engenharia e Qualidade (ECC Selecionado)

- **Ícones 100% SVG na UI:** Nunca usar emojis soltos em botões, menus ou controles do aplicativo; usar sempre ícones SVG inline padronizados.
- **Mobile-First e Unslop:** Garantir espaçamento consistente, contraste nítido nos modos Claro e Escuro, `z-index` livre de sobreposições com o menu mobile (`.mobile-menu-fab`) e alvos de toque confortáveis.
- **Verificação Antes de Enviar (`verification-loop`):** Sempre validar `node --check backend/src/index.js` (quando houver mudança no backend) e `npm run build` em `frontend/` (quando houver mudança no frontend) antes de commitar e dar push em `main`.
- **Segurança & Segredos (`security-review`):** Nunca expor ou commitar chaves/tokens (`.env`, `ASAAS`, `RESEND`, `GEMINI_API_KEY`, `TURSO_AUTH_TOKEN`); validar entradas em rotas Express e manter dados isolados por conta de usuário.
- **APIs Externas Críticas:** A narração da Bíblia usa `https://beblia.bible/BibleAudio/portuguese/{livro}/{cap}.mp3` (HTTPS padrão `443`, nunca `:81`) com cascata para proxy backend e LibriVox.
- **Pipeline 3D (`blender-skills`):** Assets 3D e renders para o 1Convite devem ser gerados/otimizados no Blender via `blender-director` / `blender-mcp` e exportados em `.glb` leve ou WebP/JPG otimizado para Web/Mobile.
