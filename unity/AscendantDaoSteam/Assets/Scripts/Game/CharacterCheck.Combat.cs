using System.Collections;
using System.IO;
using UnityEngine;
using UnityEngine.InputSystem;
using UnityEngine.InputSystem.LowLevel;
using UnityEngine.SceneManagement;

namespace AscendantDao.Game
{
    public sealed partial class CharacterCheck
    {
        Sparring bout;
        public Material qi;
        Figure fighterA, fighterB, rivalA, rivalB;
        Walker opponent;
        Vector3 home, stable;
        float heading;

        IEnumerator Combat()
        {
            bool check = Route.Flag("-combat-check");
            DontDestroyOnLoad(gameObject);
            var female = System.Array.Find(figures, f => f.name == "player-female");
            var rivalModel = System.Array.Find(figures, f => f.name == "player-male");
            female.transform.SetParent(transform);
            rivalModel.transform.SetParent(transform);
            if (check)
            {
                Bench.Active = true;
                Application.runInBackground = true;
                Application.logMessageReceived += Record;
                destination = Route.Arg("-out") ?? Path.Combine(Application.persistentDataPath, "combat-check");
                Directory.CreateDirectory(destination);
            }
            yield return SceneManager.LoadSceneAsync("Foothills");
            yield return null;
            live = FindAnyObjectByType<Rig>();
            while (live.Holding) yield return null;
            var w = live.walker;
            home = w.transform.position;
            stable = live.mount.transform.position;
            heading = w.transform.eulerAngles.y;
            fighterA = w.figure;
            fighterB = female;
            PlaceModel(female, w.transform);
            var enemy = new GameObject("Practice rival");
            var body = enemy.AddComponent<CharacterController>();
            body.height = 1.8f; body.radius = .35f; body.center = Vector3.up * .9f; body.skinWidth = .04f;
            opponent = enemy.AddComponent<Walker>();
            rivalA = rivalModel;
            rivalB = Instantiate(female);
            PlaceModel(rivalA, enemy.transform);
            PlaceModel(rivalB, enemy.transform);
            opponent.sword = Instantiate(jian).transform;
            opponent.scabbard = Instantiate(scabbard).transform;
            bout = live.gameObject.AddComponent<Sparring>();
            bout.qi = qi;
            if (!check)
            {
                ResetRound(Route.Flag("-female"));
                while (true)
                {
                    yield return null;
                    if (bout.Finished && ((Keyboard.current != null && Keyboard.current.enterKey.wasPressedThisFrame) ||
                        (Gamepad.current != null && Gamepad.current.startButton.wasPressedThisFrame)))
                        ResetRound(Route.Flag("-female"));
                }
            }

            eye = live.follow.GetComponent<Camera>();
            if (!qi) Debug.LogError("Missing sparring impact material");
            eye.targetTexture = new RenderTexture(960, 600, 24);
            eye.targetTexture.Create();
            image = new Texture2D(960, 600, TextureFormat.RGB24, false);
            live.follow.handsOff = true;
            live.follow.pitch = 12;
            live.follow.distance = 5.7f;
            pad = InputSystem.AddDevice<Gamepad>();
            Time.captureDeltaTime = 1f / 30;
            using var output = new StreamWriter(Path.Combine(destination, "combat.csv"));
            samples = output;
            samples.WriteLine("round,frame,state,playerHP,rivalHP,playerClip,rivalClip,mounted,gap,shot,playerPhase,rivalPhase");
            foreach (bool woman in new[] { false, true })
                foreach (bool ride in new[] { false, true })
                    foreach (bool win in new[] { true, false })
                    {
                        ResetRound(woman);
                        yield return Fight(ride, win);
                    }
            InputSystem.RemoveDevice(pad);
            samples.Flush();
            File.WriteAllText(Path.Combine(destination, "result.txt"), $"8 bouts, {failures} failures");
            Application.Quit(failures == 0 ? 0 : 1);
        }

        void PlaceModel(Figure fig, Transform parent)
        {
            var root = new GameObject(fig.name + " visual").transform;
            root.SetParent(parent, false);
            fig.transform.SetParent(root, false);
            fig.transform.localPosition = fighterA.transform.localPosition;
            fig.transform.localScale = fighterA.transform.localScale;
        }

        void ResetRound(bool woman)
        {
            var w = live.walker;
            live.mount.ReturnTo(stable, Quaternion.Euler(0, heading, 0));
            var fig = woman ? fighterB : fighterA;
            fig.gameObject.SetActive(true);
            w.SetFigure(fig);
            (woman ? fighterA : fighterB).gameObject.SetActive(false);
            actor = woman ? "female" : "male";
            w.frozen = false;
            w.Teleport(home, heading);
            fig.BeginLoop("Idle", 0);
            var rival = woman ? rivalA : rivalB;
            rival.gameObject.SetActive(true);
            opponent.SetFigure(rival);
            (woman ? rivalB : rivalA).gameObject.SetActive(false);
            live.follow.yaw = heading;
            opponent.Teleport(home + w.transform.forward * 5.8f, heading + 180);
            bout.Begin(w, opponent);
        }

        IEnumerator Fight(bool ride, bool win)
        {
            string id = actor + (ride ? "-mounted" : "-foot") + (win ? "-win" : "-loss");
            var w = live.walker;
            live.follow.yaw = heading + (actor == "male" ? -67 : 62);
            int hp = 100, enemy = 100, hits = 0, taken = 0, ended = -1, lastStrike = -100;
            bool missed = false;
            int retreat = -1;
            Vector2 forward = Quaternion.Euler(0, 0, live.follow.yaw - heading) * Vector2.up;
            for (int i = 0; i < 540; i++)
            {
                var state = new GamepadState();
                if (ride && i == 5) state = state.WithButton(GamepadButton.South);
                if (i == 24) state = state.WithButton(GamepadButton.North);
                if (win && retreat < 0 && opponent.figure.TargetClip == "SwordCut1") retreat = i;
                if (retreat >= 0)
                {
                    int step = i - retreat;
                    if (step < (ride ? 5 : 10))
                    {
                        state.leftStick = -forward;
                        state = state.WithButton(GamepadButton.LeftStick);
                    }
                    else if (step >= 20 && step < 26) state.leftStick = forward * .6f;
                }
                if (i == 3 || (bout.State == Sparring.Phase.Fighting && !w.figure.Busy && i - lastStrike > 22 &&
                    (!missed || (win && taken > 0 && bout.Gap < 2.6f))))
                {
                    state.rightTrigger = 1;
                    lastStrike = i;
                }
                InputSystem.QueueStateEvent(pad, state);
                yield return null;
                yield return new WaitForEndOfFrame();
                bool hit = enemy != bout.RivalHealth;
                bool hurt = hp != bout.Health;
                bool miss = !missed && bout.Misses > 0;
                if (miss) missed = true;
                if (hit)
                {
                    hits++;
                    if (bout.RivalHealth != Mathf.Max(0, enemy - 34) || !missed) Debug.LogError(id + " incorrect rival damage");
                }
                if (hurt)
                {
                    taken++;
                    if (bout.Health != Mathf.Max(0, hp - 25)) Debug.LogError(id + " incorrect player damage");
                }
                if (ended >= 0 && (hit || hurt)) Debug.LogError(id + " late damage");
                hp = bout.Health;
                enemy = bout.RivalHealth;
                if (i > 21 && !bout.Finished && (w.riding != null) != ride) Debug.LogError(id + " unexpected riding state");
                if (bout.Finished && ended < 0) ended = i;
                string shot = null;
                if (miss || hit || hurt || i == 60 || i == 110 || (retreat >= 0 && i == retreat + 17) ||
                    (ended >= 0 && (i == ended + 10 || i == ended + 40)))
                {
                    shot = id + "-" + i;
                    Capture(shot);
                }
                float heroPhase = w.figure.Through("SwordCut1");
                float rivalPhase = opponent.figure.Through("SwordCut1");
                samples.WriteLine(System.FormattableString.Invariant($"{id},{i},{bout.State},{hp},{enemy},{w.figure.TargetClip},{opponent.figure.TargetClip},{w.riding != null},{bout.Gap:F3},{shot},{heroPhase:F4},{rivalPhase:F4}"));
                if (ended >= 0 && i >= ended + 42) break;
            }
            samples.Flush();
            if (win && bout.Evaded != 1) Debug.LogError(id + " evasion failed");
            if (!missed || taken < 1 || (win ? hits != 3 || hp <= 0 || enemy != 0 : taken != 4 || hp != 0 || enemy != 100))
                Debug.LogError(id + " unexpected outcome");
            Debug.Log($"Fight {id} {bout.State} HP {hp}/{enemy} dealt {hits} taken {taken} missed {bout.Misses} evaded {bout.Evaded}");
        }
    }
}
