// Which file answers for which work of the second layer. Each has one button on the page of whoever keeps it, and pages of its own.
import type { Game } from '../../engine/game';
import type { Came } from '../page';
import { bench } from './bench';
import { board } from './board/pages';
import { borrow } from './borrow';
import { care } from './care';
import { contest } from './contest';
import { dwell } from './dwell';
import { gift } from './gift';
import { grow } from './grow';
import { judge } from './judge';
import { library } from './library';
import { order } from './order';
import { own } from './own';
import { pledge } from './pledge';
import { pool } from './pool';
import { records } from './records';
import { ride } from './ride';
import { rooms } from './rooms';
import { spar } from './spar';
import { supply } from './supply';
import type { MoreWork } from './types';

/**
 * Where a press comes from. `id`: the whole id of the person or thing ("redDust:someWell.keeper"); for a thing of an ordinary house
 * "<land>:room.<town>.<kind>.<thing>". `place`: the part before the last point. `hour` is NaN when the client gives none.
 */
export interface Ctx { id: string; place: string; land: string; hour: number }
/** `why`: why it cannot be pressed now. `hide`: it does not show at all. */
export interface Shown { label: string; under?: string; why?: string | null; hide?: boolean }
export interface Handler<K extends MoreWork['is']> {
  button(g: Game, c: Ctx, w: Extract<MoreWork, { is: K }>): Shown;
  /** `inner` is null when it is opened, and then the id of a button of its own page. No page in the answer: the keeper's page shows again. */
  press(g: Game, c: Ctx, w: Extract<MoreWork, { is: K }>, inner: string | null): Came;
}
const ALL: { [K in MoreWork['is']]: Handler<K> } = { bench, spar, order, library, grow, care, dwell, judge, borrow, contest, board, ride, rooms, pool, pledge, own, supply, records, gift };
export const isMore = (w: { is: string }): w is MoreWork => Object.hasOwn(ALL, w.is);
export const moreButton = (g: Game, c: Ctx, w: MoreWork): Shown => (ALL[w.is] as unknown as Handler<MoreWork['is']>).button(g, c, w as never);
export const morePress = (g: Game, c: Ctx, w: MoreWork, inner: string | null): Came => (ALL[w.is] as unknown as Handler<MoreWork['is']>).press(g, c, w as never, inner);

/** Under this name its state is kept: the definition's own, or the town's when it stands in every house of a kind (`place` is ''). */
export const keyOf = (c: Ctx, def: { id: string; place: string }): string => (def.place ? def.id : `${c.place}.${def.id}`);
