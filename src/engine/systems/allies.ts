import { BEAST_BY_ID } from '../../data/beasts';
import type { GameState } from '../state';
import { activeCompanions, companionPower } from './beasts';
import { partnerAllyPower, partnerDef } from './companions';
import { discipleAllyPower, discipleAtSide } from './lineage';
import { activeCombatPuppet } from './puppets';

// Companion beasts, combat puppets, your Dao companion and a disciple strike beside the player.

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
  return allies;
}
