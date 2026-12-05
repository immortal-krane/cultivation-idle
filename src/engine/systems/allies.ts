import { BEAST_BY_ID } from '../../data/beasts';
import { ABILITY_LEVEL, SHADOW_CLONE_MAX, SHADOW_CLONE_PER_REALM, SHADOW_CLONE_POWER, SHADOW_CLONE_REALM } from '../../data/daoAbilities';
import { daoLevel } from './dao';
import type { GameState } from '../state';
import { activeCompanions, beastName, companionPower } from './beasts';
import { circleAllies } from './circle';
import { partnerAllyPower, partnerDef } from './companions';
import { discipleAllyPower, discipleAtSide } from './lineage';
import { pastLifeEchoes } from './beyond';
import { beingAlly } from './beyondPath';
import { retinueAllies } from './immortal';
import { activeCombatPuppets, EXTRA_PUPPET_SHARE, puppetPowerMult } from './puppets';
import { swarmAlly } from './races';

// Companion beasts, combat puppets, your Dao companion, a disciple, and from Eternal Origin the echoes
// of your past lives, strike beside the player.

export interface Ally {
  name: string;
  icon: string;
  /** Fraction of the player's attack per strike. */
  power: number;
}

export function combatAllies(state: GameState, playerAttack: number): Ally[] {
  const allies: Ally[] = activeCompanions(state).map((b) => ({
    name: beastName(b),
    icon: BEAST_BY_ID[b.species].icon,
    power: companionPower(state, b),
  }));
  // Combat puppets: one for anybody with the slot, up to four for a puppeteer, whose puppets strike
  // harder with the path and with Puppetry (roadmap stage 41).
  const puppetMult = puppetPowerMult(state);
  activeCombatPuppets(state).forEach((puppet, i) => {
    if (puppet.combatPower) allies.push({ name: puppet.name, icon: puppet.icon, power: puppet.combatPower * puppetMult * (i === 0 ? 1 : EXTRA_PUPPET_SHARE) });
  });
  const partner = partnerDef(state);
  if (partner) allies.push({ name: partner.name, icon: partner.icon, power: partnerAllyPower(state, playerAttack) });
  // A friend come to help on the road, and the first of your sworn kin (systems/circle.ts, roadmap stage 60).
  allies.push(...circleAllies(state, playerAttack));
  const disciple = discipleAtSide(state);
  if (disciple) allies.push({ name: disciple.name, icon: '🙇', power: discipleAllyPower(state) });
  for (const echo of pastLifeEchoes(state)) allies.push({ name: `Echo of ${echo.name}`, icon: '👥', power: echo.power });
  allies.push(...retinueAllies(state));
  // A Gu Spirit's fighting swarm (roadmap stage 63).
  const swarm = swarmAlly(state);
  if (swarm) allies.push(swarm);
  const being = beingAlly(state);
  if (being) allies.push(being);
  const shadow = shadowClone(state);
  if (shadow) allies.push(shadow);
  return allies;
}

/** Your shadow, stood up beside you: the Dao of Darkness's reward from Earth Immortal (data/daoAbilities.ts). */
export function shadowClone(state: GameState): Ally | null {
  if (state.player.realm < SHADOW_CLONE_REALM || daoLevel(state, 'darkness') < ABILITY_LEVEL) return null;
  const power = Math.min(SHADOW_CLONE_MAX, SHADOW_CLONE_POWER + SHADOW_CLONE_PER_REALM * (state.player.realm - SHADOW_CLONE_REALM));
  return { name: 'Your shadow', icon: '👤', power };
}
