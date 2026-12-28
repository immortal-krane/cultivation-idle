// Keyboard, mouse and controller, through one set of actions (Input System).
//
// Two maps. "World" moves the cultivator and the camera; "Menu" only opens and closes menus. While a
// menu has focus the World map is disabled, so nothing behind the menu walks or turns, and the menu
// itself is driven by the UI module's own navigation (arrows, stick, d-pad, Enter, South button).
using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed class Controls
    {
        public readonly InputActionMap World = new InputActionMap("World");
        public readonly InputActionMap Menus = new InputActionMap("Menus");
        public readonly InputAction Move, Look, Run, Interact, Draw, Strike, Zoom, ZoomHold, Fly, Rise, Turn;
        public readonly InputAction IdleMenu, Map, Settings, Back, Bare;
        /// <summary>For a fight (Hunts.cs): the heavy blow, a step aside, and the four arts on the belt.</summary>
        public readonly InputAction Burst, Dodge;
        public readonly InputAction[] Arts = new InputAction[4];
        /// <summary>One's own flute (Flute.cs): out and away, and its five notes. On the keyboard four of them are the arts' keys, which are only for a drawn sword.</summary>
        public readonly InputAction Flute; public readonly InputAction[] Notes = new InputAction[5];

        public Controls()
        {
            Move = World.AddAction("Move", InputActionType.Value);
            Move.AddCompositeBinding("2DVector").With("Up", "<Keyboard>/w").With("Down", "<Keyboard>/s").With("Left", "<Keyboard>/a").With("Right", "<Keyboard>/d");
            Move.AddCompositeBinding("2DVector").With("Up", "<Keyboard>/upArrow").With("Down", "<Keyboard>/downArrow").With("Left", "<Keyboard>/leftArrow").With("Right", "<Keyboard>/rightArrow");
            Move.AddBinding("<Gamepad>/leftStick");

            Look = World.AddAction("Look", InputActionType.Value);
            Look.AddBinding("<Mouse>/delta").WithProcessor("scaleVector2(x=0.05,y=0.05)");
            Look.AddBinding("<Gamepad>/rightStick").WithProcessor("scaleVector2(x=2.2,y=1.6)");

            Run = World.AddAction("Run", InputActionType.Button);
            Run.AddBinding("<Keyboard>/leftShift");
            Run.AddBinding("<Gamepad>/leftStickPress");

            Interact = World.AddAction("Interact", InputActionType.Button);
            Interact.AddBinding("<Keyboard>/e");
            Interact.AddBinding("<Gamepad>/buttonSouth");

            Draw = World.AddAction("Draw", InputActionType.Button);
            Draw.AddBinding("<Keyboard>/q");
            Draw.AddBinding("<Gamepad>/buttonNorth");

            Strike = World.AddAction("Strike", InputActionType.Button);
            Strike.AddBinding("<Mouse>/leftButton");
            Strike.AddBinding("<Gamepad>/rightTrigger");

            Burst = World.AddAction("Burst", InputActionType.Button);
            Burst.AddBinding("<Mouse>/rightButton");
            Burst.AddBinding("<Gamepad>/leftTrigger");
            Dodge = World.AddAction("Dodge", InputActionType.Button);
            Dodge.AddBinding("<Keyboard>/space");
            Dodge.AddBinding("<Gamepad>/buttonWest");
            var pad = new[] { "dpad/left", "dpad/down", "dpad/right", "rightStickPress" };
            for (int i = 0; i < Arts.Length; i++)
            {
                Arts[i] = World.AddAction("Art" + (i + 1), InputActionType.Button);
                Arts[i].AddBinding("<Keyboard>/" + (i + 1));
                Arts[i].AddBinding("<Gamepad>/" + pad[i]);
            }

            Flute = World.AddAction("Flute", InputActionType.Button);
            Flute.AddBinding("<Keyboard>/v");
            Flute.AddBinding("<Gamepad>/rightStickPress");
            var holes = new[] { "dpad/left", "dpad/down", "dpad/right", "leftShoulder", "rightShoulder" };
            for (int i = 0; i < Notes.Length; i++)
            {
                Notes[i] = World.AddAction("Note" + (i + 1), InputActionType.Button);
                Notes[i].AddBinding("<Keyboard>/" + (i + 1));
                Notes[i].AddBinding("<Gamepad>/" + holes[i]);
            }

            // A piece of furniture in hand (AbodeHome.cs). The step aside in a fight is on the same button: nobody fights at home.
            Turn = World.AddAction("Turn", InputActionType.Button);
            Turn.AddBinding("<Keyboard>/r");
            Turn.AddBinding("<Gamepad>/buttonWest");

            Zoom = World.AddAction("Zoom", InputActionType.Value);
            Zoom.AddBinding("<Mouse>/scroll/y").WithProcessor("scale(factor=0.01)");
            // Held, on a controller: the right shoulder brings the camera in, the left takes it out.
            ZoomHold = World.AddAction("ZoomHold", InputActionType.Value);
            ZoomHold.AddCompositeBinding("1DAxis").With("Positive", "<Gamepad>/rightShoulder").With("Negative", "<Gamepad>/leftShoulder");

            // For looking round the world while it is built (Walker.Fly), keyboard only: not the game's own flight.
            Fly = World.AddAction("Fly", InputActionType.Button);
            Fly.AddBinding("<Keyboard>/f");
            Rise = World.AddAction("Rise", InputActionType.Value);
            Rise.AddCompositeBinding("1DAxis").With("Positive", "<Keyboard>/space").With("Negative", "<Keyboard>/c");

            IdleMenu = Menus.AddAction("IdleMenu", InputActionType.Button);
            IdleMenu.AddBinding("<Keyboard>/tab");
            IdleMenu.AddBinding("<Gamepad>/start");

            Map = Menus.AddAction("Map", InputActionType.Button);
            Map.AddBinding("<Keyboard>/m");
            Map.AddBinding("<Gamepad>/select");

            Settings = Menus.AddAction("Settings", InputActionType.Button);
            Settings.AddBinding("<Keyboard>/f10");
            Settings.AddBinding("<Gamepad>/dpad/up");

            Back = Menus.AddAction("Back", InputActionType.Button);
            Back.AddBinding("<Keyboard>/escape");
            Back.AddBinding("<Gamepad>/buttonEast");

            // No button of a controller is free: there the settings page clears the screen, and Back brings it back.
            Bare = Menus.AddAction("Bare", InputActionType.Button);
            Bare.AddBinding("<Keyboard>/h");

            // Changed keys, kept by what each action is called ("Interact=<Keyboard>/f;..."): the actions
            // are made afresh on every start, so Unity's own saved form (keyed by action id) would not match.
            foreach (var pair in PlayerPrefs.GetString(KeysPref, "").Split(';'))
            {
                int eq = pair.IndexOf('=');
                if (eq <= 0) continue;
                var a = World.FindAction(pair.Substring(0, eq)) ?? Menus.FindAction(pair.Substring(0, eq));
                int i = a == null ? -1 : KeyboardBinding(a);
                if (i >= 0) a.ApplyBindingOverride(i, pair.Substring(eq + 1));
            }
            InputSystem.onActionChange += (o, change) =>
            {
                if (change != InputActionChange.ActionPerformed) return;
                var a = o as InputAction;
                if (a == null || a.activeControl == null) return;
                usingGamepad = a.activeControl.device is Gamepad;
            };
        }

        const string KeysPref = "keys";
        static bool usingGamepad;

        /// <summary>The keys a player may change, by what they do.</summary>
        public IEnumerable<KeyValuePair<string, InputAction>> Changeable()
        {
            yield return new KeyValuePair<string, InputAction>("Use, go in, talk", Interact);
            yield return new KeyValuePair<string, InputAction>("Draw or sheathe the sword", Draw);
            yield return new KeyValuePair<string, InputAction>("Strike", Strike);
            yield return new KeyValuePair<string, InputAction>("Heavy blow", Burst);
            yield return new KeyValuePair<string, InputAction>("Step aside in a fight", Dodge);
            yield return new KeyValuePair<string, InputAction>("Run", Run);
            yield return new KeyValuePair<string, InputAction>("Play your flute, once you have one", Flute);
            yield return new KeyValuePair<string, InputAction>("Turn furniture", Turn);
            yield return new KeyValuePair<string, InputAction>("Cultivation card", IdleMenu);
            yield return new KeyValuePair<string, InputAction>("Map", Map);
            yield return new KeyValuePair<string, InputAction>("Settings", Settings);
            yield return new KeyValuePair<string, InputAction>("Clear the screen", Bare);
        }

        static int KeyboardBinding(InputAction a)
        {
            for (int i = 0; i < a.bindings.Count; i++)
            {
                var p = a.bindings[i].effectivePath ?? "";
                if (!a.bindings[i].isComposite && !a.bindings[i].isPartOfComposite && (p.StartsWith("<Keyboard>") || p.StartsWith("<Mouse>"))) return i;
            }
            return -1;
        }

        /// <summary>Wait for the next key or mouse button and make it this action's. Esc cancels.</summary>
        public void Rebind(InputAction a, Action done)
        {
            int i = KeyboardBinding(a);
            if (i < 0) { done(); return; }
            var map = a.actionMap;
            bool was = map.enabled;
            map.Disable();
            a.PerformInteractiveRebinding(i)
                .WithControlsExcluding("<Mouse>/position")
                .WithControlsExcluding("<Mouse>/delta")
                .WithControlsExcluding("<Mouse>/scroll")
                .WithControlsExcluding("<Gamepad>")
                .WithCancelingThrough("<Keyboard>/escape")
                .OnMatchWaitForAnother(0.1f)
                .OnComplete(op => { op.Dispose(); if (was) map.Enable(); SaveKeys(); done(); })
                .OnCancel(op => { op.Dispose(); if (was) map.Enable(); done(); })
                .Start();
        }

        public void ResetKeys()
        {
            World.RemoveAllBindingOverrides();
            Menus.RemoveAllBindingOverrides();
            PlayerPrefs.DeleteKey(KeysPref);
        }

        public void SaveKeys()
        {
            var parts = new List<string>();
            foreach (var kv in Changeable())
            {
                int i = KeyboardBinding(kv.Value);
                if (i < 0) continue;
                var o = kv.Value.bindings[i].overridePath;
                if (!string.IsNullOrEmpty(o)) parts.Add(kv.Value.name + "=" + o);
            }
            PlayerPrefs.SetString(KeysPref, string.Join(";", parts));
            PlayerPrefs.Save();
        }

        /// <summary>What to press for this action on the device last used: "E", "A", "Left mouse".</summary>
        public string Label(InputAction a)
        {
            var all = a.bindings;
            for (int i = 0; i < all.Count; i++)
            {
                var b = all[i]; var p = b.effectivePath ?? "";
                if (b.isComposite || b.isPartOfComposite) continue;
                bool pad = p.StartsWith("<Gamepad>", StringComparison.Ordinal);
                if (pad != UsingGamepad) continue;
                string name; if (!named.TryGetValue(p, out name)) named[p] = name = pad ? PadName(p) : KeyName(p);
                return name;
            }
            return "";
        }

        /// <summary>Each path's name, made once: the prompt asks on every picture.</summary>
        static readonly Dictionary<string, string> named = new Dictionary<string, string>();

        static string KeyName(string p)
        {
            return InputControlPath.ToHumanReadableString(p, InputControlPath.HumanReadableStringOptions.OmitDevice).Replace("Left Button", "Left mouse").Replace("Right Button", "Right mouse").Replace("Left Shift", "Shift");
        }

        static string PadName(string p)
        {
            switch (p.Substring("<Gamepad>/".Length))
            {
                case "buttonSouth": return "A";
                case "buttonNorth": return "Y";
                case "buttonEast": return "B";
                case "buttonWest": return "X";
                case "start": return "Menu";
                case "select": return "View";
                case "rightTrigger": return "RT";
                case "leftTrigger": return "LT";
                case "rightShoulder": return "RB";
                case "leftShoulder": return "LB";
                case "leftStickPress": return "LS";
                case "rightStickPress": return "RS";
                case "dpad/up": return "D-pad up";
                case "dpad/left": return "D-pad left";
                case "dpad/right": return "D-pad right";
                case "dpad/down": return "D-pad down";
                default: return p;
            }
        }

        public void Enable() { World.Enable(); Menus.Enable(); }

        /// <summary>A menu took focus: the world stops listening. Closed: it listens again.</summary>
        public void MenuOpen(bool open)
        {
            if (open) World.Disable(); else World.Enable();
        }

        /// <summary>Whether the last thing pressed was on a controller (prompts name its buttons then).</summary>
        public static bool UsingGamepad { get { return usingGamepad; } }
    }
}
