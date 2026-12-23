import { describe, it, expect } from 'vitest';
import { HEROES, HERO_LIST } from '../data/itemsConfig';
import { WORLD1_LEVELS } from '../data/world1Levels';
import { createLevelSession, stepLevelSession } from '../engine/levelEngine';

describe('Chaminha Bros. — Motor 2D HD e Mundo 1', () => {
  it('inicializa corretamente todas as 6 fases do Mundo 1 para os 3 heróis', () => {
    const levelIds = ['1-1', '1-2', '1-3', 'fort-1', '1-4', 'boss-1'];
    for (const id of levelIds) {
      const spec = WORLD1_LEVELS[id];
      expect(spec).toBeTruthy();
      expect(spec.grid.length).toBe(14);
      for (const hero of HERO_LIST) {
        const session = createLevelSession(spec, hero, 'small', false);
        expect(session.status).toBe('playing');
        expect(session.player.form).toBe('small');
        expect(session.player.h).toBe(30);
      }
    }
  });

  it('movimenta o herói, pula e respeita a diferença de forma Pequeno vs Super', () => {
    const smallSession = createLevelSession(WORLD1_LEVELS['1-1'], HEROES.chaminha, 'small', false);
    const superSession = createLevelSession(WORLD1_LEVELS['1-1'], HEROES.chaminha, 'super', false);
    expect(superSession.player.h).toBeGreaterThan(smallSession.player.h);

    const startX = smallSession.player.x;
    for (let i = 0; i < 20; i++) {
      stepLevelSession(smallSession, { right: true }, 1 / 60);
    }
    expect(smallSession.player.x).toBeGreaterThan(startX + 10);

    // Garante que está no chão e testa o pulo
    for (let i = 0; i < 30; i++) {
      stepLevelSession(smallSession, {}, 1 / 60);
    }
    expect(smallSession.player.onGround).toBe(true);
    stepLevelSession(smallSession, { jump: true }, 1 / 60);
    expect(smallSession.player.vy).toBeLessThan(0);
  });

  it('Brasinha pula mais alto que Chaminha e Princesa Lívia flutua na queda', () => {
    const c = createLevelSession(WORLD1_LEVELS['1-1'], HEROES.chaminha, 'super', false);
    const b = createLevelSession(WORLD1_LEVELS['1-1'], HEROES.brasinha, 'super', false);
    const l = createLevelSession(WORLD1_LEVELS['1-1'], HEROES.livia, 'super', false);

    for (let i = 0; i < 30; i++) {
      stepLevelSession(c, {}, 1 / 60);
      stepLevelSession(b, {}, 1 / 60);
      stepLevelSession(l, {}, 1 / 60);
    }

    stepLevelSession(c, { jump: true }, 1 / 60);
    stepLevelSession(b, { jump: true }, 1 / 60);
    expect(b.player.vy).toBeLessThan(c.player.vy);

    // Simula queda da Princesa Lívia segurando Pular (flutuação suave)
    l.player.onGround = false;
    l.player.vy = 150;
    l.player.prevJump = true;
    stepLevelSession(l, { jump: true }, 1 / 60);
    expect(l.player.vy).toBeLessThanOrEqual(45);
  });

  it('forma Palavra Viva dispara projéteis e Asa Plena habilita Barra de Fé cheia', () => {
    const fireSession = createLevelSession(WORLD1_LEVELS['1-1'], HEROES.chaminha, 'palavra', false);
    stepLevelSession(fireSession, { action: true }, 1 / 60);
    expect(fireSession.projectiles.length).toBe(1);
    expect(fireSession.projectiles[0].kind).toBe('fire');

    const wingSession = createLevelSession(WORLD1_LEVELS['1-1'], HEROES.brasinha, 'small', true);
    expect(wingSession.player.form).toBe('aguia');
    expect(wingSession.player.pMeter).toBe(1);
  });

  it('vence a fase ao alcançar o Portal da Luz', () => {
    const session = createLevelSession(WORLD1_LEVELS['1-1'], HEROES.chaminha, 'super', false);
    session.player.x = WORLD1_LEVELS['1-1'].goalX * 36;
    session.player.y = 11 * 36 - 10;
    stepLevelSession(session, {}, 1 / 60);
    expect(session.status).toBe('won');
    expect(session.score).toBeGreaterThanOrEqual(1000);
  });
});
