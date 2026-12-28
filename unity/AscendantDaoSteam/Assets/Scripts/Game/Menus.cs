// The menus of the first route: the idle card (what the cultivator is doing), the map with fast
// travel, the settings, and a keeper's errand. The full idle screens are later (docs/STEAM-UNITY-PLAN.md).
using System;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public static class Menus
    {
        public static void Idle(Route r)
        {
            var h = r.session.Hero;
            var m = r.hud.OpenMenu("Cultivation", h == null ? r.session.Note : null);
            if (h != null)
            {
                r.hud.Line(m, h.Name + " — " + r.content.Realm(h));
                r.hud.Line(m, "Now: " + r.content.Activity(h));
                r.hud.Line(m, "When nothing is queued: " + (h.IdleActivity ?? "meditate"));
                r.hud.Line(m, "Spirit stones: " + Short(h.SpiritStones));
                var arts = "";
                foreach (var a in h.Arts) if (a != null) arts += (arts.Length > 0 ? ", " : "") + r.content.Name(r.content.ArtName, a);
                r.hud.Line(m, "Arts: " + (arts.Length > 0 ? arts : "none set"));
                r.hud.Line(m, "Life " + ((int)h.Lives + 1) + ". Last played " + When(h.LastUpdate) + ".");
                r.hud.Line(m, "Changing what you do is on the full idle pages: on the website today, in the Steam client later. Walking never pauses it.", Paper.Faded);
            }
            r.hud.Button(m, "Back to walking", () => r.hud.Close());
        }

        public static void Map(Route r)
        {
            var m = r.hud.OpenMenu("Map", "Fast travel to a place you have found. Map journeys between regions take days, as on the website.");
            foreach (var s in r.FastTravelSpots())
            {
                var spot = s;
                if (r.Found(spot)) r.hud.Button(m, spot.title + (spot.steamOnly ? "  (Steam)" : ""), () => r.Travel(spot));
                else r.hud.Line(m, spot.title + ": not found yet", Paper.Faded);
            }
            r.hud.Button(m, "Close", () => r.hud.Close());
        }

        public static void SettingsMenu(Route r) { SettingsMenu(r.hud, r.controls, r.followCamera); }

        /// <summary>The settings. With `leave`, also the way out of the game.</summary>
        public static void SettingsMenu(Hud hud, Controls controls, FollowCamera cam, Action leave = null)
        {
            var m = hud.OpenMenu("Settings", "The day, its people and your qi go on while a page is open. No beast strikes you then.");
            hud.Slider(m, "Text size", 0.8f, 1.6f, Settings.TextScale, v => { Settings.TextScale = v; hud.ApplyTextScale(); });
            hud.Slider(m, "Look sensitivity", 0.2f, 3f, Settings.LookSensitivity, v => { Settings.LookSensitivity = v; cam.sensitivity = v; });
            hud.Button(m, "Invert look up and down: " + (Settings.InvertY ? "on" : "off"), () => { Settings.InvertY = !Settings.InvertY; cam.invertY = Settings.InvertY; hud.Close(); SettingsMenu(hud, controls, cam, leave); });
            hud.Button(m, "Calm camera: " + (Settings.CalmCamera ? "on" : "off"), () => { Settings.CalmCamera = !Settings.CalmCamera; cam.calm = Settings.CalmCamera; hud.Close(); SettingsMenu(hud, controls, cam, leave); });
            hud.Button(m, "Work at places: " + (Settings.WorkByItself ? "by itself" : "by hand"), () => { Settings.WorkByItself = !Settings.WorkByItself; hud.Close(); SettingsMenu(hud, controls, cam, leave); });
            hud.Button(m, "Compass in the corner: " + (Settings.Compass ? "on" : "off"), () => { Settings.Compass = !Settings.Compass; hud.Close(); SettingsMenu(hud, controls, cam, leave); });
            hud.Button(m, "Keys at the foot of the screen: " + (KnownKeys.Choice == 0 ? "until you know them" : KnownKeys.Choice == 1 ? "always" : "never"), () => { KnownKeys.Choice = (KnownKeys.Choice + 1) % 3; hud.Close(); SettingsMenu(hud, controls, cam, leave); });
            hud.Slider(m, "Volume of everything", 0, 1, Settings.Effects, v => { Settings.Effects = v; AudioListener.volume = v; });
            hud.Slider(m, "Wind, water and birds", 0, 1, Settings.Around, v => Settings.Around = v);
            hud.Button(m, Settings.Fullscreen ? "Window: fullscreen (switch to windowed)" : "Window: windowed (switch to fullscreen)", () => { Settings.Fullscreen = !Settings.Fullscreen; Settings.ApplyWindow(); hud.Close(); SettingsMenu(hud, controls, cam, leave); });
            hud.Button(m, Settings.Preset == 0 ? "Drawing: fuller (switch to lighter)" : "Drawing: lighter (switch to fuller)", () => { Settings.Preset = 1 - Settings.Preset; Settings.ApplyPreset(); hud.Close(); SettingsMenu(hud, controls, cam, leave); });
            if (Bare.Can) hud.Button(m, "Clear the screen (" + controls.Label(controls.Back) + " brings it back)", () => { hud.CloseAll(); Bare.Clear(); });
            hud.Button(m, "Keys", () => { hud.Close(); Keys(hud, controls, cam, leave); });
            if (leave != null) hud.Button(m, "Save and leave the game", () => leave());
            hud.Button(m, "Close", () => hud.Close());
        }

        /// <summary>Change a key: choose what it does, then press the new key (Esc to keep the old one).</summary>
        static void Keys(Hud hud, Controls controls, FollowCamera cam, Action leave)
        {
            var m = hud.OpenMenu("Keys", "Choose one, then press the key or mouse button you want for it. Esc keeps the old one. The controller's buttons stay as they are.");
            foreach (var kv in controls.Changeable())
            {
                var action = kv.Value;
                var name = kv.Key;
                var label = KeyName(action);
                hud.Button(m, name + ":  " + label, () =>
                {
                    hud.Close();
                    hud.OpenMenu("Press a key for: " + name, "Esc keeps " + label + ".");
                    controls.Rebind(action, () => { hud.Close(); Keys(hud, controls, cam, leave); });
                });
            }
            hud.Button(m, "Put every key back as it was", () => { controls.ResetKeys(); hud.Close(); Keys(hud, controls, cam, leave); });
            hud.Button(m, "Back to settings", () => { hud.Close(); SettingsMenu(hud, controls, cam, leave); });
        }

        static string KeyName(UnityEngine.InputSystem.InputAction a)
        {
            foreach (var b in a.bindings)
            {
                var p = b.effectivePath ?? "";
                if (p.StartsWith("<Keyboard>") || p.StartsWith("<Mouse>"))
                    return UnityEngine.InputSystem.InputControlPath.ToHumanReadableString(p, UnityEngine.InputSystem.InputControlPath.HumanReadableStringOptions.OmitDevice);
            }
            return "none";
        }

        public static void Keeper(Route r, Spot s)
        {
            var week = SaveSession.WeekOf(DateTime.UtcNow);
            var m = r.hud.OpenMenu(s.title, "PROPOSAL: the waystation and its keeper are new, on the approved Azure Foothills sheet (no. 11). Waiting for the owner's yes.");
            r.hud.Line(m, "\"Cloudrest's teahouse sends its leaf down to me, and the porters are late again. Carry this week's tin from the teahouse and I'll pay you for the walk.\"");
            r.hud.Button(m, "Hand over the tea (weekly errand)", () =>
            {
                var receipt = r.session.Claim(s.commission, week);
                r.hud.Close();
                if (receipt == null) r.hud.Toast(r.session.Note, 8);
                else if (receipt["settled"] != null && receipt["settled"].Bool) r.hud.Toast("You have already carried this week's tea. The keeper has nothing more this week.");
                else r.hud.Toast("The keeper pays for the tea. The reward is waiting for your cultivator (receipt " + receipt["id"].Number + "): it arrives the next time your cultivation runs, here or on the website, and only once.", 9);
                r.Leave(s);
            });
            r.hud.Button(m, "Not now", () => r.hud.Close());
        }

        /// <summary>A large amount the way the website writes it: 4.35e27 is "4.35 octillion" there; here, its digits' size.</summary>
        public static string Short(double v)
        {
            string[] names = { "", " thousand", " million", " billion", " trillion", " quadrillion", " quintillion", " sextillion", " septillion", " octillion", " nonillion", " decillion" };
            int k = 0;
            while (Math.Abs(v) >= 1000 && k < names.Length - 1) { v /= 1000; k++; }
            return (k == 0 ? v.ToString("0") : v.ToString("0.##")) + names[k];
        }

        static string When(double ms)
        {
            var t = new DateTime(1970, 1, 1, 0, 0, 0, DateTimeKind.Utc).AddMilliseconds(ms).ToLocalTime();
            return t.ToString("d MMM, HH:mm");
        }
    }
}
