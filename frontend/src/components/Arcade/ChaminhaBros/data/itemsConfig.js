// ═══════════════════════════════════════════════════════════════════
// CHAMINHA BROS. — Catálogo de Heróis, 9 Formas Oficiais e Itens
// ═══════════════════════════════════════════════════════════════════

export const HEROES = {
  chaminha: {
    id: 'chaminha',
    name: 'Chaminha',
    title: 'Guardião da Chama',
    trait: 'Equilibrado em velocidade e pulo',
    color: '#F97316',
    coreColor: '#FFE566',
    accentColor: '#EAB308',
    speedMult: 1.0,
    jumpMult: 1.0,
    gravityMult: 1.0,
    floatDuration: 0
  },
  brasinha: {
    id: 'brasinha',
    name: 'Brasinha',
    title: 'Irmão Esmeralda',
    trait: 'Pulo 12% mais alto e queda suave',
    color: '#10B981',
    coreColor: '#A7F3D0',
    accentColor: '#EAB308',
    speedMult: 1.02,
    jumpMult: 1.11,
    gravityMult: 0.94,
    floatDuration: 0
  },
  livia: {
    id: 'livia',
    name: 'Princesa Lívia',
    title: 'Luz do Reino',
    trait: 'Flutua suavemente no ar por 1s',
    color: '#FDBA74',
    coreColor: '#FFF7ED',
    accentColor: '#10B981',
    hairColor: '#6B3F26',
    speedMult: 0.97,
    jumpMult: 1.02,
    gravityMult: 0.96,
    floatDuration: 1.05
  }
};

export const HERO_LIST = [HEROES.chaminha, HEROES.brasinha, HEROES.livia];

// As 9 Formas Oficiais (Fiel ao Super Mario Bros. 3)
export const HERO_FORMS = {
  small: { id: 'small', name: 'Pequeno', scaleY: 0.68, canBreakBrick: false, canShoot: false, canFly: false },
  super: { id: 'super', name: 'Super', scaleY: 1.0, canBreakBrick: true, canShoot: false, canFly: false },
  palavra: { id: 'palavra', name: 'Palavra Viva', scaleY: 1.0, canBreakBrick: true, canShoot: true, shootType: 'fire', canFly: false },
  aguia: { id: 'aguia', name: 'Asas de Águia', scaleY: 1.0, canBreakBrick: true, canShoot: false, canFly: true, canSpin: true },
  armadura: { id: 'armadura', name: 'Armadura de Deus', scaleY: 1.0, canBreakBrick: true, canShoot: false, canFly: true, canSpin: true, canStatue: true },
  rocha: { id: 'rocha', name: 'Rocha Inabalável', scaleY: 1.0, canBreakBrick: true, invincible: true },
  aguas: { id: 'aguas', name: 'Manto das Águas', scaleY: 1.0, canBreakBrick: true, swimBoost: true },
  guerreiro: { id: 'guerreiro', name: 'Guerreiro da Fé', scaleY: 1.0, canBreakBrick: true, canShoot: true, shootType: 'hammer', canFly: false },
  coluna: { id: 'coluna', name: 'Coluna de Fogo', scaleY: 1.0, canBreakBrick: true, invincible: true }
};

export const ITEMS_CATALOG = {
  pao_vida: {
    id: 'pao_vida',
    name: 'Pão da Vida',
    desc: 'Transforma em forma Super e aguenta 1 golpe extra',
    type: 'powerup',
    grantsForm: 'super',
    color: '#F59E0B'
  },
  palavra_viva: {
    id: 'palavra_viva',
    name: 'Palavra Viva',
    desc: 'Dispara fagulhas luminosas contra inimigos',
    type: 'powerup',
    grantsForm: 'palavra',
    color: '#F97316'
  },
  asas_aguia: {
    id: 'asas_aguia',
    name: 'Asas de Águia',
    desc: 'Plana, gira com luz e voa com a Barra de Fé cheia',
    type: 'powerup',
    grantsForm: 'aguia',
    color: '#EAB308'
  },
  armadura_deus: {
    id: 'armadura_deus',
    name: 'Armadura de Deus',
    desc: 'Asas de Águia + poder da Rocha Inabalável (agachar + B)',
    type: 'powerup',
    grantsForm: 'armadura',
    color: '#D97706'
  },
  martelo_fe: {
    id: 'martelo_fe',
    name: 'Martelo da Fé',
    desc: 'Lança martelos de luz poderosos em arco',
    type: 'powerup',
    grantsForm: 'guerreiro',
    color: '#3B82F6'
  },
  coluna_fogo: {
    id: 'coluna_fogo',
    name: 'Coluna de Fogo',
    desc: 'Invencibilidade cintilante temporária',
    type: 'powerup',
    grantsForm: 'coluna',
    color: '#FACC15'
  },
  asa_plena: {
    id: 'asa_plena',
    name: 'Asa Plena',
    desc: 'Item de Mapa: voo ilimitado durante toda a próxima fase',
    type: 'map',
    effect: 'p_wing',
    color: '#F59E0B'
  },
  nuvem_gloria: {
    id: 'nuvem_gloria',
    name: 'Nuvem de Glória',
    desc: 'Item de Mapa: pula a fase selecionada direto para a próxima',
    type: 'map',
    effect: 'skip_level',
    color: '#38BDF8'
  },
  harpa_davi: {
    id: 'harpa_davi',
    name: 'Harpa de Davi',
    desc: 'Item de Mapa: restaura +2 vidas e abençoa a jornada',
    type: 'map',
    effect: 'extra_lives',
    color: '#10B981'
  }
};

export const TENT_REWARD_POOL = ['pao_vida', 'palavra_viva', 'asas_aguia', 'armadura_deus', 'martelo_fe', 'asa_plena'];
