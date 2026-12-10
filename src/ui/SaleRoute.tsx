import { saleRoute } from '../engine/systems/saleRoute';
import { duration, fmt } from './format';
import { useGame } from './useGame';

/**
 * Where an item sells and what the walk there costs, in the storage ring's item detail (the
 * Foundations audit, 8 Dec 2026). Only markets the player has been to; never a sale from afar, and
 * never a guess at what an auction would bring.
 */
export function SaleRouteLine({ itemId }: { itemId: string }) {
  const s = useGame().state;
  const r = saleRoute(s, itemId);
  if (!r) return null;
  const each = `💠 ${fmt(r.each)} each`;
  const pedlar = r.pedlarEach !== null ? ` A pedlar takes it from the ring for 💠 ${fmt(r.pedlarEach)} each once it is marked as junk.` : '';
  const auction = r.auctionHere ? ' The auction hall here may fetch more or less: nobody knows until the bidding ends.' : '';

  let text: string;
  if (r.onRoad) text = `Any market pays ${each}. Nothing is open on the road.`;
  else if (r.hereOpen) text = `The market here pays ${each}, as every market does.${auction}`;
  else if (r.nearest) {
    const road = r.nearest.seconds > 0 ? `${duration(r.nearest.seconds)} away by road, 💠 ${fmt(r.nearest.supplies)} in supplies` : 'a step away';
    text = `Sells for ${each} at ${r.nearest.town}, the nearest market you know, ${road}.${pedlar}`;
  } else text = `A market pays ${each}, but you know none you can reach from here.${pedlar}`;

  return <span className="faint text-xs">{text}</span>;
}
