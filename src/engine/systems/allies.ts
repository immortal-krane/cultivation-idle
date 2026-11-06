import { BEAST_BY_ID } from '../../data/beasts';
import type { GameState } from '../state';
import { activeCompanions, companionPower } from './beasts';
import { partnerAllyPower, partnerDef } from './companions';
import { discipleAllyPower, discipleAtSide } from './lineage';
import { pastLifeEchoes } from './beyond';
import { beingAlly } from './beyondPath';
import { retinueAllies } from './immortal';
import { activeCombatPuppet } from './puppets';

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
    name: BEAST_BY_ID[b.species].name,
    icon: BEAST_BY_ID[b.species].icon,
    power: companionPower(state, b),
  }));
  const puppet = activeCombatPuppet(state);
  if (puppet?.combatPower) allies.push({ name: puppet.name, icon: puppet.icon, power: puppet.combatPower });
  const partner = partnerDef(state);
  if (partner) allies.push({ name: partner.name, icon: partner.icon, power: partnerAllyPower(state, playerAttack) });
  const disciple = discipleAtSide(state);
  if (disciple) allies.push({ name: disciple.name, icon: '🙇', power: discipleAllyPower(state) });
  for (const echo of pastLifeEchoes(state)) allies.push({ name: `Echo of ${echo.name}`, icon: '👥', power: echo.power });
  allies.push(...retinueAllies(state));
  const being = beingAlly(state);
  if (being) allies.push(being);
  return allies;
}
