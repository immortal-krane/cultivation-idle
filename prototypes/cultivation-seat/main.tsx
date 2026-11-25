// PROTOTYPE, throwaway. The real game shell (sidebar, top bar, Chronicle) and the real engine, on a
// save that is never written, with only the Cultivation page's body swapped for a variant. Nothing
// in src/ is changed: the variant is laid over the page from outside (VariantPortal below).
//
//   /prototypes/cultivation-seat/?variant=A|B|current&save=fresh|established|late
//
// ← and → (or the bar at the foot) flip between variants.
//
// An entry file that mounts components, not a module of them: fast refresh has nothing to keep here.
/* oxlint-disable react/only-export-components */
import { StrictMode, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import '../../src/fonts.css';
import '../../src/index.css';
import '../../src/themes.css';
import App from '../../src/App';
import { Game } from '../../src/engine/game';
import { upgradeRaw } from '../../src/engine/save';
import { applyUiArt } from '../../src/ui/art/gameArt';
import { useDetailAttribute } from '../../src/ui/useDetail';
import { GameContext } from '../../src/ui/useGame';
import shot from '../../e2e/.shot-save.json';
import lateRaw from '../../dev-save-maxed.txt?raw';
import { STORY_BEATS } from '../../src/data/story';
import { VariantA, VariantB } from './variants';
import './prototype.css';

const params = new URLSearchParams(location.search);
const VARIANTS = ['A', 'B', 'current'] as const;
type Variant = (typeof VARIANTS)[number];
const NAMES: Record<Variant, string> = { A: 'The scene', B: 'The road', current: 'As built now' };

async function loadSave(which: string): Promise<Record<string, any>> {
  if (which === 'late') {
    const s = JSON.parse(atob(lateRaw.trim()));
    s.player.name = 'Shangguan Wanrou of the Nine-Fold Cloud-Piercing Sword Pavilion';
    return s;
  }
  if (which === 'fresh') {
    // A new cultivator made through the real screens (e2e-redesign, freshSave), kept beside the screenshots.
    const got = await fetch('/screenshots/redesign/fresh-save.json').then((r) => (r.ok ? r.json() : null)).catch(() => null);
    if (got) return got;
  }
  const s = structuredClone(shot) as Record<string, any>;
  s.action = { type: 'meditate' };
  return s;
}

function VariantPortal({ variant }: { variant: Variant }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  // The Cultivation page's own body is hidden and the variant drawn in its place, again each time
  // the page is drawn anew (going to another page and back).
  useEffect(() => {
    if (variant === 'current') return;
    const find = () => {
      const page = document.querySelector<HTMLElement>('main .cultivation-page');
      const box = page?.parentElement ?? null;
      if (!box) return setHost(null);
      let mount = box.querySelector<HTMLElement>(':scope > .proto-mount');
      if (!mount) {
        mount = document.createElement('div');
        mount.className = 'proto-mount';
        box.prepend(mount);
      }
      setHost((h) => (h === mount ? h : mount));
    };
    find();
    const watch = new MutationObserver(find);
    watch.observe(document.body, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, [variant]);
  if (variant === 'current' || !host) return null;
  return createPortal(variant === 'A' ? <VariantA /> : <VariantB />, host);
}

function Switcher({ variant }: { variant: Variant }) {
  const go = (by: number) => {
    const next = VARIANTS[(VARIANTS.indexOf(variant) + by + VARIANTS.length) % VARIANTS.length];
    params.set('variant', next);
    location.search = params.toString();
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  return (
    <div className="proto-switcher" role="group" aria-label="Prototype variant">
      <button type="button" onClick={() => go(-1)} aria-label="Previous variant">
        ←
      </button>
      <span>
        PROTOTYPE {variant} · {NAMES[variant]}
      </span>
      <button type="button" onClick={() => go(1)} aria-label="Next variant">
        →
      </button>
    </div>
  );
}

function Prototype({ game, variant }: { game: Game; variant: Variant }) {
  useDetailAttribute();
  return (
    <GameContext.Provider value={game}>
      <div className={`proto proto-${variant}`}>
        <App />
        <VariantPortal variant={variant} />
      </div>
      {!params.has('clean') && <Switcher variant={variant} />}
    </GameContext.Provider>
  );
}

async function start() {
  applyUiArt();
  const variant = (VARIANTS as readonly string[]).includes(params.get('variant') ?? '') ? (params.get('variant') as Variant) : 'A';
  const raw = await loadSave(params.get('save') ?? 'established');
  raw.lastUpdate = Date.now();
  raw.story = { ...(raw.story ?? {}), queue: [] };
  // story=off: the story already read, so its chapters do not stand over the layout being judged.
  if (params.get('story') === 'off') raw.story = { ...raw.story, seen: STORY_BEATS.map((b) => b.id) };
  const game = Game.fromState(upgradeRaw(raw), 'PROTOTYPE-wipe-me');
  // Never written anywhere: this is a picture of the game, not a save of it.
  game.save = () => {};
  (window as any).__game = game;
  setInterval(() => game.update(Date.now()), 200);
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Prototype game={game} variant={variant} />
    </StrictMode>,
  );
}
void start();
