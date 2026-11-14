import { updateSettings, useSettings, type DeviceSettings } from '../platform/settings';

/**
 * The device presentation settings, as controls.
 *
 * Shared by the title screen and the in-game settings page, because a player who turns the music
 * down before starting should not find it loud again once they are in, and because two copies of
 * the same six controls drift apart.
 */
export function DeviceSettingsFields() {
  const settings = useSettings();

  const slider = (label: string, key: 'masterVolume' | 'sfxVolume' | 'musicVolume') => (
    <label className="setting-row" key={key}>
      <span>{label}</span>
      <input type="range" min={0} max={1} step={0.05} value={settings[key]} onChange={(e) => updateSettings({ [key]: Number(e.target.value) })} />
      <span className="faint" style={{ width: 36, textAlign: 'right' }}>
        {Math.round(settings[key] * 100)}%
      </span>
    </label>
  );

  const toggle = (label: string, key: 'muted' | 'visualEffects' | 'reducedMotion' | 'lightWalk' | 'walking' | 'compactHeader' | 'skipMenu', hint: string) => (
    <label className="setting-row" key={key}>
      <span>
        {label}
        <div className="faint text-xs">{hint}</div>
      </span>
      <input type="checkbox" checked={settings[key as keyof DeviceSettings] as boolean} onChange={(e) => updateSettings({ [key]: e.target.checked })} />
    </label>
  );

  return (
    <>
      {slider('Master volume', 'masterVolume')}
      {slider('Sound effects', 'sfxVolume')}
      {slider('Music', 'musicVolume')}
      {toggle('Mute everything', 'muted', 'Silences effects and music.')}
      {toggle('Visual effects', 'visualEffects', 'Breakthrough ripples, flashes and lightning, and the movement and numbers in a fight.')}
      {toggle('Reduced motion', 'reducedMotion', 'Replaces movement with gentle fades.')}
      {toggle('Compact page headers', 'compactHeader', 'Each page’s painting as a shorter band, so more of the page fits on the first screen.')}
      {toggle('Walking the world', 'walking', 'A Walk button on the map and in each town, to walk the region you stand in, in 3D. Off, the world is the map alone.')}
      {toggle('Open straight into the game', 'skipMenu', 'Skip the main menu and carry on with your last cultivator. Return to main menu still brings it back.')}
      {settings.walking && toggle('Lighter walking mode', 'lightWalk', 'Walking the world in 3D: fewer trees, no ink lines and lighter weather, for a phone or a slower computer.')}
    </>
  );
}
