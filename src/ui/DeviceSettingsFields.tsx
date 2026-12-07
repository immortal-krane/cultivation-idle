import { useEffect, useState } from 'react';
import { freeSwordKey, keyName, updateSettings, useSettings, type DeviceSettings } from '../platform/settings';
import { offerUndo } from './undo';

/**
 * The device presentation settings, as controls.
 *
 * Shared by the title screen and the in-game settings page, because a player who turns the music
 * down before starting should not find it loud again once they are in, and because two copies of
 * the same six controls drift apart.
 */
/**
 * Which of them: all of them on the title screen, and on the Settings page each in its own group
 * (roadmap stage 39), still drawn from this one list.
 */
export type DeviceGroup = 'all' | 'sound' | 'motion' | 'display' | 'start';

export function DeviceSettingsFields({ group = 'all' }: { group?: DeviceGroup }) {
  const settings = useSettings();
  const show = (g: Exclude<DeviceGroup, 'all'>) => group === 'all' || group === g;

  const slider = (label: string, key: 'masterVolume' | 'sfxVolume' | 'musicVolume') => (
    <label className="setting-row" key={key}>
      <span>{label}</span>
      <input type="range" min={0} max={1} step={0.05} value={settings[key]} onChange={(e) => updateSettings({ [key]: Number(e.target.value) })} />
      <span className="faint" style={{ width: 36, textAlign: 'right' }}>
        {Math.round(settings[key] * 100)}%
      </span>
    </label>
  );

  const toggle = (label: string, key: 'muted' | 'visualEffects' | 'flashes' | 'reducedMotion' | 'lightWalk' | 'bareWalk' | 'walking' | 'compactHeader' | 'compactView' | 'skipMenu' | 'codexTick' | 'drone' | 'screenEdge', hint: string) => (
    <label className="setting-row" key={key}>
      <span>
        {label}
        <div className="faint text-xs">{hint}</div>
      </span>
      <input type="checkbox" checked={settings[key as keyof DeviceSettings] as boolean} onChange={(e) => {
          const was = settings[key as keyof DeviceSettings] as boolean;
          updateSettings({ [key]: e.target.checked });
          // The walking settings change what the world looks like, or whether it can be walked at all,
          // and were found switched by accident (roadmap stage 55): said, with the way back.
          if (key === 'walking' || key === 'lightWalk' || key === 'bareWalk') {
            offerUndo(`${label} is ${e.target.checked ? 'on' : 'off'}.`, () => updateSettings({ [key]: was }));
          }
        }} />
    </label>
  );

  return (
    <>
      {show('sound') && slider('Master volume', 'masterVolume')}
      {show('sound') && slider('Sound effects', 'sfxVolume')}
      {show('sound') && slider('Music', 'musicVolume')}
      {show('sound') && toggle('Drone under the music', 'drone', 'The low hum that swells and falls like waves. Off keeps the music and effects.')}
      {show('sound') && toggle('Mute everything', 'muted', 'Silences effects and music.')}
      {show('motion') && toggle('Visual effects', 'visualEffects', 'Breakthrough ripples, flashes and lightning, and the movement and numbers in a fight.')}
      {show('motion') && toggle('Reduced motion', 'reducedMotion', 'Replaces movement with gentle fades.')}
      {show('motion') && toggle('Screen edge', 'screenEdge', 'The edge of the screen turns calm while you meditate and warns in Qi Deviation or when your vitality runs low in a fight, naming the warning in the corner.')}
      {show('motion') && toggle('Flashes and shake', 'flashes', 'A foe lit up as it is struck, you shaking when hit, the white of a lightning bolt. Off keeps the rest of the movement.')}
      {show('motion') && (
        <label className="setting-row" key="battleAdvice">
          <span>
            Battle advice
            <div className="faint text-xs">In a fight by hand, the art to press now marked, with one line of why. On its own, it shows until Foundation Establishment.</div>
          </span>
          <select value={settings.battleAdvice} onChange={(e) => updateSettings({ battleAdvice: e.target.value as 'auto' | 'on' | 'off' })}>
            <option value="auto">Until Foundation</option>
            <option value="on">Always</option>
            <option value="off">Never</option>
          </select>
        </label>
      )}
      {show('display') && toggle('Compact page headers', 'compactHeader', 'Each page’s painting as a shorter band, so more of the page fits on the first screen.')}
      {show('display') && toggle('Compact view', 'compactView', 'Tighter spacing on every page, so more of it fits at once. The same pages and everything on them.')}
      {/* How the Chronicle sits on a wide screen (settings, chronicleView): the same choice its own
          "Keep beside the page" and "One line" buttons make. */}
      {show('display') && (
        <label className="setting-row" key="chronicleView">
          <span>
            Keep the Chronicle beside the page
            <div className="faint text-xs">On a wide screen, the whole Chronicle open in a column beside every page. Off, its latest entry is one line under the page, and pressing it opens the rest. A phone always opens it from the seal.</div>
          </span>
          <input type="checkbox" checked={settings.chronicleView === 'column'} onChange={(e) => updateSettings({ chronicleView: e.target.checked ? 'column' : 'line' })} />
        </label>
      )}
      {show('motion') && toggle('Walking the world', 'walking', 'A Walk button on the map and in each town, to walk the region you stand in, in 3D. Off, the world is the map alone.')}
      {show('display') && toggle('Tick items you have had', 'codexTick', 'A green ✓ beside items already in your codex, in markets, the auction and the travelling merchants, so the new ones stand out.')}
      {show('start') && toggle('Open straight into the game', 'skipMenu', 'Skip the main menu and carry on with your last cultivator. Return to main menu still brings it back.')}
      {show('motion') && settings.walking && toggle('Lighter walking mode', 'lightWalk', 'Walking the world in 3D: fewer trees, no ink lines and lighter weather, for a phone or a slower computer.')}
      {show('motion') && settings.walking && toggle('Lightest walking mode', 'bareWalk', 'Everything the lighter mode drops, and no grass, rain, snow or small creatures either, for a computer that still struggles in the towns.')}
      {show('motion') && settings.walking && <SwordKeyRow />}
    </>
  );
}

/**
 * The walk's Draw/Sheathe key (world3d/sword.ts): press the button, then the key you want. A key
 * the walk already uses is refused, with which it is; Escape leaves it as it was.
 */
function SwordKeyRow() {
  const { swordKey } = useSettings();
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  useEffect(() => {
    if (!listening) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === 'Escape') {
        setListening(false);
        setNote(null);
        return;
      }
      if (!freeSwordKey(e.code)) {
        setNote(`${keyName(e.code) || e.key} is taken by the walk, or cannot be used. Try another key.`);
        return;
      }
      updateSettings({ swordKey: e.code });
      setNote(`Draw or sheathe is now ${keyName(e.code)}.`);
      setListening(false);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [listening]);
  return (
    <div className="setting-row">
      <span>
        Draw or sheathe your sword
        <div className="faint text-xs">The key that draws your sword in the walk, or puts it away. On the sword path; a cut draws it too.</div>
        <div className="faint text-xs" role="status" aria-live="polite">
          {note}
        </div>
      </span>
      <button type="button" className="small" onClick={() => {
        setNote(listening ? null : 'Press the key you want, or Escape to keep this one.');
        setListening(!listening);
      }}>
        {listening ? 'Press a key…' : keyName(swordKey)}
      </button>
    </div>
  );
}
