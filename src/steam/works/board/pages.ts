// The pages of a board (data/steamWorks.ts, BoardDef): who plays there, what they give, the game itself, the games that somebody left
// standing, and how it is played, for whoever has never sat down to it. The rules of it all are run.ts; the pieces move in rules.ts.
//
// "with:<who>" is somebody's page, "sit:<who>:<hand>" sits down, "play:<who>" the game that stands. On the game: "move:<who>:<n>:b2e2",
// "think:<who>:<n>", "draw", "lay" and "resign" the same way, n being how many moves there have been. "try:<study>:<moves>" is a game left
// standing, with all its moves in the id, for nothing of it is saved. A page of a game carries `board` (page.ts), which the client draws.
import { BOARD_REGARD, GOOD_GAME, type BoardStudy, type BoardWord, type Handicap } from '../../../data/steamWorks';
import type { Game as Engine } from '../../../engine/game';
import type { GameState } from '../../../engine/state';
import { RANKED } from '../../../engine/systems/blessing';
import { stepOf } from '../../../engine/systems/known';
import { EVENT_BY_ID, eventOn, nextWords } from '../../living/run';
import { button, came, type BoardView, type Button, type Came, type Page } from '../../page';
import { all, isHere, personOf, SPOT_BY_ID } from '../../spots/run';
import { inHours } from '../../tasks/run';
import { DEF } from '../defs';
import { keyOf, type Ctx, type Handler } from '../registry';
import { inCheck, legal, letter, RED, write, type Played, type Side } from './rules';
import { answerTo, beaten, DAY, gameOf, gamesLeft, made, move, nameAt, noteStudy, offerDraw, oneOf, playerOf, reply, resign, seatOf, sit, sitWhy, studyId, tried, yours, type Def, type Game, type Over, type Player } from './run';

const GIVES: Record<Handicap, string> = { even: 'Play even', horse: 'They play without a horse', cannon: 'They play without a cannon', wagon: 'They play without a wagon', horses: 'They play without both horses' };
const PLACES = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];
const WHY: Record<Over['why'], string> = {
  mate: 'The general is in check, and there is no way out of it.', stuck: 'There is no move left to make, and here that loses.', chased: 'The same check, for the third time. Whoever will not leave off has lost.',
  again: 'It has stood like this three times. That is a draw.', fifty: 'Nothing has been taken for fifty moves. That is a draw.', bare: 'Neither side has anything left that could cross the river. That is a draw.',
  long: 'They want the table for supper. That is a draw.', laid: 'You lay your general on his side.', agreed: 'You shake hands on a draw.',
};
/** How it is played, for whoever has never done it. */
const HOW: { title: string; text: string[] }[] = [
  { title: 'The board, and what it is about', text: [
    'Two armies of sixteen stand on the points where the lines cross. Red moves first, and then one move each. A piece takes by going to where another stands. Across the middle runs a river, and at each end there is a palace of nine points, with a cross drawn in it.',
    'You win when their general is attacked and cannot get out of it. You also win when they have no move left at all. If your own general is attacked you must see to that before anything else.',
    'The two generals may never look at each other down an open line. Whoever would open that line may not make the move.',
  ] },
  { title: 'Those who go far', text: [
    'The wagon goes as far as it likes in a straight line. It is the strongest thing on the board, and worth two of anything else.',
    'The cannon goes like the wagon. But to take something it must jump: there must be exactly one piece between them, of either side, no matter whose.',
    'The horse goes one point straight and then one aslant. If something stands on that first point, straight in front of it, it cannot go that way. People forget this until their first supper here.',
  ] },
  { title: 'Those who stay at home, and the soldiers', text: [
    'The general goes one point, straight, and never leaves the palace. His two guards go one point aslant, and do not leave it either.',
    'The elephant goes two points aslant, and not if anything stands on the point between. It cannot swim, so it never crosses the river.',
    'A soldier goes one point ahead. Once he is over the river he may go sideways as well. He never goes back, not even at the far edge.',
  ] },
  { title: 'When nobody wins', text: [
    'When the board has stood exactly the same three times it is a draw. But if one of the two has given check every single time, that one has lost. Hunting a general round and round is not chess.',
    'It is a draw after fifty moves on both sides in which nothing was taken, and when neither has anything left that can cross the river.',
    'You cannot take a move back. You can get up from any game and leave it. Nobody here touches a board that is standing.',
  ] },
];

const capital = (x: string): string => x.replace(/^./, (c) => c.toUpperCase());
const record = (s: GameState, key: string, who: string): string => {
  const { won, lost, drawn } = seatOf(s, key, who);
  return won + lost + drawn ? `${won} won, ${lost} lost${drawn ? `, ${drawn} drawn` : ''}` : '';
};
const back = button('home', 'Back to the boards');

/** Why somebody cannot be played with now, or empty. */
function away(s: GameState, c: Ctx, def: Def, p: Player): string {
  const spot = SPOT_BY_ID.get(def.place || c.place), who = p.person && spot ? personOf(spot, p.person) : undefined;
  if (spot && p.when && !all(s, spot, p.when)) return p.shut ?? 'They are not playing.';
  if (spot && who && !isHere(s, spot, who, c.hour)) return 'Not here at this hour';
  return p.hours && !Number.isNaN(c.hour) && !inHours(c.hour, p.hours) ? 'Not here at this hour' : '';
}
function home(s: GameState, key: string, def: Def): Page {
  const n = beaten(s, key, def), name = nameAt(s, key, def), left = gamesLeft(s, key, def), day = def.day;
  const standing = [...def.players.map((p) => p.id), DAY].filter((w) => gameOf(s, key, w));
  const seen = (def.studies ?? []).filter((d) => stepOf(s, studyId(def, d))).length, on = !!day && eventOn(s, day.event), e = day && EVENT_BY_ID.get(day.event);
  return {
    title: def.name, sub: name, text: [def.says],
    notes: [n ? `You have beaten ${n} of the ${def.players.length} who play here.` : '', name ? '' : 'What counts for your name here is a game in which nobody gave you anything.', standing.length ? `${standing.length === 1 ? 'One game is' : `${standing.length} games are`} standing as you left ${standing.length === 1 ? 'it' : 'them'}.` : '', left ? '' : 'That is enough new games for one day.', day && !on && e ? `${day.name}. ${nextWords(s, e)}` : ''].filter(Boolean),
    buttons: [
      ...(day && (on || standing.includes(DAY)) ? [button(`with:${DAY}`, day.name, on ? 'It is today' : 'Your board is still standing')] : []),
      button('people', 'Sit down with somebody', standing.length ? 'Or go back to a game' : ''),
      ...(def.studies?.length ? [button('studies', 'Look at a game somebody has left', `${seen} of ${def.studies.length} seen through`)] : []),
      button('how:0', 'Ask how it is played'),
    ],
  };
}
const people = (s: GameState, c: Ctx, key: string, def: Def): Page => ({
  title: 'Who plays here', sub: def.name, text: [], notes: [],
  buttons: [...def.players.map((p) => { const no = away(s, c, def, p); return button(`with:${p.id}`, p.name, no || (gameOf(s, key, p.id) ? 'Your game is standing' : record(s, key, p.id)), !no); }), back],
});
function face(s: GameState, key: string, def: Def, who: string, own: boolean): Page {
  const p = playerOf(def, who)!, d = who === DAY ? def.day! : null, standing = gameOf(s, key, who), { fine } = seatOf(s, key, who);
  const hands: Handicap[] = d ? [d.without] : ['even', ...(p.gives ?? [])], why = standing ? null : sitWhy(s, key, def, who, hands[0]), e = d && EVENT_BY_ID.get(d.event);
  const shut = d && !standing && !eventOn(s, d.event) ? (e ? nextWords(s, e) : 'It is not held at present.') : why;
  return {
    title: d ? d.name : p.name, sub: d ? (fine ? `Your best place: the ${PLACES[fine]}` : '') : record(s, key, who), text: d ? [d.says] : [p.who, p.tell],
    notes: [standing ? `Your game stands at move ${(standing.p.moves.length >> 1) + 1}.` : shut ?? '', d ? `${GIVES[d.without]}. Your place among the others is by how many moves you last.` : hands.length > 1 && !standing ? 'Whoever gives something begins.' : '', !d && p.person && seatOf(s, key, who).fine >= BOARD_REGARD ? 'You know each other well over a board. The rest is for talking.' : ''].filter(Boolean),
    buttons: [
      ...(standing ? [button(`play:${who}`, 'Go on with it')] : shut === null ? hands.map((h) => button(`sit:${who}:${h}`, d ? 'Sit down at the last board' : GIVES[h], h === 'even' && !d ? 'And it counts for your name here' : '')) : []),
      ...(!standing && d ? [button('rivals', 'See who else is sitting there')] : []),
      ...(own ? [] : [back]),
    ],
  };
}

const view = (who: string, p: Played, you: Side, x: Partial<BoardView>): BoardView => ({
  who, you: you === RED ? 'red' : 'black', turn: '', at: Array.from(p.board.at, letter).join(''), legal: [], press: '', think: '', last: p.moves.length ? write(p.moves[p.moves.length - 1]) : '',
  check: inCheck(p.board, p.board.side), over: '', moves: p.moves.length, took: p.took.map(letter).join(''), ...x,
});
const colour = (you: Side): string => (you === RED ? 'You are red, and red begins.' : 'You are black, and red begins.');
function table(def: Def, who: string, g: Game, says = '', note = ''): Page {
  const p = playerOf(def, who)!, n = g.p.moves.length, me = yours(g), at = `${who}:${n}`;
  return {
    title: who === DAY ? def.day!.name : p.name, sub: me ? 'Your move' : 'They are thinking', text: says ? [says] : [],
    notes: [note, n < 2 ? colour(g.you) : '', me && inCheck(g.p.board, g.you) ? 'You are in check.' : ''].filter(Boolean),
    buttons: [
      ...(me ? [button(`draw:${at}`, 'Offer a draw')] : [button(`think:${at}`, 'Let them think')]),
      ...(me ? [button(`lay:${at}`, 'Give it up')] : []), button('home', 'Leave the game standing'),
    ],
    board: view(p.name, g.p, g.you, me ? { turn: 'you', legal: legal(g.p.board).map(write), press: `move:${at}:` } : { turn: 'them', think: `think:${at}` }),
  };
}
/** What they say, by one of their lists: another line with every move and game. */
const say = (def: Def, who: string, g: Game, word: BoardWord): string => oneOf(playerOf(def, who)!.says[word], `${g.seed}/${g.p.moves.length}/${word}`);

function ended(s: GameState, key: string, def: Def, who: string, o: Over): Page {
  const { game } = o, p = playerOf(def, who)!, mine = o.won === game.you, d = who === DAY ? def.day! : null, result = !o.won ? 'drawn' : mine ? 'won' : 'lost';
  const list = d ? [...d.rivals].sort((a, b) => b.lasts - a.lasts).map((r) => `${r.name}, ${r.lasts}`) : [];
  if (d) list.splice(o.place! - 1, 0, `you, ${o.moves}`);
  return {
    title: d ? d.name : p.name, sub: d ? `You came ${PLACES[o.place!] ?? 'last'}.` : result === 'drawn' ? 'A draw' : `You have ${result}`,
    text: [WHY[o.why], say(def, who, game, mine ? 'loses' : o.won ? 'wins' : 'drawn'), ...(d ? [o.place === 1 ? d.won : o.place! > d.rivals.length ? d.last : d.placed] : [])].filter(Boolean),
    notes: [d ? `How many moves each has lasted: ${list.join('; ')}.` : capital(record(s, key, who)), !d && !mine && o.moves < GOOD_GAME && o.why === 'laid' ? 'It was over before it was a game.' : '', ...o.said].filter(Boolean),
    buttons: [...(d ? [] : [button(`with:${who}`, 'Set them up again')]), back], board: view(p.name, game.p, game.you, { over: result }),
  };
}

// ---- Games that somebody left standing

const goal = (d: BoardStudy): string => ('mate' in d.goal ? (d.goal.mate === 1 ? 'You are red. It can be won in one move.' : `You are red. It can be won in ${['', '', 'two', 'three'][d.goal.mate]} moves.`) : `You are red. Be still there after ${['', '', 'two', 'three', 'four'][d.goal.hold]} moves.`);
const studies = (s: GameState, def: Def): Page => ({
  title: 'Games left standing', sub: def.name, text: ['Whoever sat here has gone to see about a camel. You may move the pieces. They are put back afterwards.'], notes: [],
  buttons: [...(def.studies ?? []).map((d) => button(`study:${d.id}`, d.name, stepOf(s, studyId(def, d)) ? 'Seen through' : 'mate' in d.goal ? `Won in ${['', 'one', 'two', 'three'][d.goal.mate]}` : 'Hold out')), back],
});
function study(g: Engine, def: Def, d: BoardStudy, moves: string): Page | null {
  const t = tried(d, moves);
  if (!t) return null;
  if (t.end === 'done') g.world((x) => noteStudy(x, def, d));
  const all: Button = button('studies', 'Look at another');
  return {
    title: d.name, sub: t.end === 'done' ? 'Seen through' : t.end ? 'Not this way' : t.yours ? 'Your move' : 'They are looking for the best that is left', text: [t.end === 'done' ? d.done : t.end ? d.again : moves ? '' : d.says].filter(Boolean),
    notes: t.end ? [] : [goal(d)], buttons: [...(!t.end && !t.yours ? [button(`wait:${d.id}:${moves}`, 'Let them think')] : []), ...(moves ? [button(`study:${d.id}`, 'Put the pieces back')] : []), all],
    board: view(def.name, t.p, RED, t.end ? { over: t.end === 'done' ? 'won' : 'lost' } : t.yours ? { turn: 'you', legal: legal(t.p.board).map(write), press: `try:${d.id}:${moves}` } : { turn: 'them', think: `wait:${d.id}:${moves}` }),
  };
}

const how = (n: number): Page => ({ title: HOW[n].title, sub: `${n + 1} of ${HOW.length}`, text: HOW[n].text, notes: [], buttons: [...(HOW[n + 1] ? [button(`how:${n + 1}`, 'Go on')] : []), ...(n ? [button(`how:${n - 1}`, 'The one before')] : []), back] });

export const board: Handler<'board'> = {
  button(g, c, w) {
    const s = g.state, def = DEF.boards.get(w.board);
    if (!def) return { label: '', hide: true };
    const key = keyOf(c, def), p = w.who ? playerOf(def, w.who) : undefined, no = p ? away(s, c, def, p) : '', named = nameAt(s, key, def);
    if (w.who && !p) return { label: '', hide: true };
    return { label: p ? 'Play a game of chess' : def.name, under: p ? (gameOf(s, key, p.id) ? 'Your game is standing' : record(s, key, p.id)) : named, why: s.legacy.seasonal ? RANKED : no || null };
  },
  press(g: Engine, c, w, inner): Came {
    const s = g.state, def = DEF.boards.get(w.board);
    if (!def || s.legacy.seasonal) return came(def ? { toast: RANKED } : {});
    const key = keyOf(c, def), own = w.who ? playerOf(def, w.who) : undefined;
    const [verb = '', who = '', x = '', y = ''] = (inner ?? '').split(':'), n = /^\d+$/.test(x) ? Number(x) : -1, p = playerOf(def, who);
    const first = (): Page => (own ? face(s, key, def, own.id, true) : home(s, key, def));
    const show = (page: Page | null): Came => came({ page: page ?? first() });
    if (verb === 'people' && !own) return show(people(s, c, key, def));
    if (verb === 'how') return show(HOW[Number(who)] ? how(Number(who)) : null);
    if (verb === 'studies' && def.studies?.length) return show(studies(s, def));
    if (verb === 'rivals' && def.day) return show({ title: 'Who else is sitting there', sub: def.day.name, text: [], notes: def.day.rivals.map((r) => `${r.name}. ${r.says}`), buttons: [button(`with:${DAY}`, 'Back to your own board')] });
    const d = def.studies?.find((k) => k.id === who);
    if (d && (verb === 'study' || verb === 'try')) return show(study(g, def, d, verb === 'try' ? x : ''));
    if (d && verb === 'wait') {
      const t = tried(d, x), m = t && !t.end && !t.yours ? answerTo(d, t.p) : null;
      return show(study(g, def, d, m ? x + write(m.move) : x));
    }
    if (!p || (own && who !== own.id)) return show(null);
    // Whoever has gone home does not move; the game waits for them.
    const no = who === DAY ? '' : away(s, c, def, p);
    if (no) return came({ toast: no, page: first() });
    if (verb === 'sit') {
      const why = who === DAY && !eventOn(s, def.day!.event) ? 'It is not today.' : sitWhy(s, key, def, who, x), game = why ? null : g.world((e) => sit(e, key, def, who, x));
      return game ? show(table(def, who, game, say(def, who, game, 'open'))) : came({ toast: why ?? '', page: face(s, key, def, who, !!own) });
    }
    if (verb === 'move' || verb === 'think' || verb === 'draw' || verb === 'resign') {
      const was = gameOf(s, key, who), had = was?.p.took.length ?? 0;
      if (verb === 'draw') {
        const o = g.world((e) => offerDraw(e, key, def, who, n));
        if (o && o !== 'no') return show(ended(s, key, def, who, o));
        if (o && was) return show(table(def, who, was, say(def, who, was, 'refuse')));
      }
      const o = verb === 'resign' ? g.world((e) => resign(e, key, def, who, n)) : null;
      if (o) return show(ended(s, key, def, who, o));
      const mine = verb === 'move' ? g.world((e) => move(e, key, def, who, n, y)) : null, theirs = verb === 'think' ? g.world((e) => reply(e, key, def, who)) : null;
      const over = mine?.over ?? theirs?.over, now = gameOf(s, key, who);
      if (over) return show(ended(s, key, def, who, over));
      if (now) {
        const took = now.p.took.length > had, check = inCheck(now.p.board, now.p.board.side);
        const word: BoardWord | null = mine ? (check ? 'checked' : took ? 'lose' : null) : theirs ? (check ? 'check' : theirs.slip ? 'slip' : took ? 'take' : null) : null;
        return show(table(def, who, now, word ? say(def, who, now, word) : ''));
      }
    }
    const game = gameOf(s, key, who);
    if (verb === 'lay' && game && yours(game)) return show({ title: p.name, sub: `Move ${made(game) + 1}`, text: ['You could lay your general on his side. It counts as a game lost.'], notes: [], buttons: [button(`resign:${who}:${game.p.moves.length}`, 'Lay him down'), button(`play:${who}`, 'No. Go on')] });
    if ((verb === 'play' || verb === 'move' || verb === 'think' || verb === 'draw') && game) return show(table(def, who, game, verb === 'play' ? say(def, who, game, 'back') : ''));
    return show(face(s, key, def, who, !!own));
  },
};
