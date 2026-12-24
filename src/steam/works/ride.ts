// The page of a ride (data/steamWorks.ts, RideDef): where it goes, what it costs, and why it does not. The rules are
// engine/systems/world/ride.ts, and the client carries them.
import type { RideDef } from '../../data/steamWorks';
import type { GameState } from '../../engine/state';
import { fareOf, pageStamp, ride as takeRide, rideWhy, stopWhy, type Moment } from '../../engine/systems/world/ride';
import { purse, stones } from '../doorAuction';
import { button, came, type Page } from '../page';
import { skyNow } from '../spots/run';
import type { Ask } from '../spots/types';
import { DEF } from './defs';
import { meets } from './dwell';
import type { Ctx, Handler } from './registry';

const moment = (s: GameState, c: Ctx): Moment => ({ hour: c.hour, sky: skyNow(s, c.land, c.hour) });

function stopsPage(s: GameState, c: Ctx, def: RideDef<Ask>): Page {
  const why = rideWhy(s, def, moment(s, c)), fare = fareOf(def), stamp = pageStamp(s);
  return {
    title: def.name, sub: '', text: [def.says], notes: [...(why ? [why] : []), ...(fare ? purse(s) : ['It costs nothing.'])],
    buttons: def.stops.map((x) => {
      const shut = stopWhy(x, meets(s, c, x.when)) ?? (why ? 'Not now' : null);
      return button(`go:${stamp}:${x.place}`, x.name, shut ?? (fare ? stones(fare) : ''), !shut);
    }),
  };
}

export const ride: Handler<'ride'> = {
  button: (g, c, w) => {
    const def = DEF.rides.get(w.line);
    if (!def) return { label: '', hide: true };
    // It can always be asked about: the page says why nobody sets out.
    return { label: 'Ask to be taken along', under: rideWhy(g.state, def, moment(g.state, c)) ?? (fareOf(def) ? stones(fareOf(def)) : '') };
  },
  press: (g, c, w, inner) => {
    const s = g.state, def = DEF.rides.get(w.line);
    if (!def) return came({});
    if (!inner?.startsWith('go:')) return came({ page: stopsPage(s, c, def) });
    // The place's own id has a colon in it: only the first after the stamp parts them.
    const cut = inner.indexOf(':', 3), place = inner.slice(cut + 1), stop = def.stops.find((x) => x.place === place);
    const may = !!stop && meets(s, c, stop.when), now = moment(s, c);
    const why = stop ? stopWhy(stop, may) ?? rideWhy(s, def, now) : null;
    const gone = why ? null : g.world((e) => takeRide(e, def, place, may, now, Number(inner.slice(3, cut))));
    return gone ? came({ toast: gone.talk, goes: { to: gone.to, by: gone.by } }) : came({ toast: why ?? '', page: stopsPage(s, c, def) });
  },
};
