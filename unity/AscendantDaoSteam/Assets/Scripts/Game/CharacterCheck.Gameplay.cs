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
        Rig live;
        Gamepad pad;
        string actor;
        StreamWriter samples;

        IEnumerator Gameplay()
        {
            DontDestroyOnLoad(gameObject);
            Application.runInBackground = true;
            Application.logMessageReceived += Record;
            destination = Route.Arg("-out") ?? Path.Combine(Application.persistentDataPath, "gameplay-check");
            Directory.CreateDirectory(destination);
            var female = System.Array.Find(figures, f => f.name == "player-female");
            female.transform.SetParent(transform);
            Bench.Active = true;
            yield return SceneManager.LoadSceneAsync("Foothills");
            yield return null;
            live = FindAnyObjectByType<Rig>();
            while (live.Holding) yield return null;
            if (!live.mount.GetComponentInChildren<BeastMotion>().HasStride) Debug.LogError("Missing paw animation");
            eye = live.follow.GetComponent<Camera>();
            eye.targetTexture = new RenderTexture(960, 600, 24);
            eye.targetTexture.Create();
            image = new Texture2D(960, 600, TextureFormat.RGB24, false);
            baked = new Mesh();
            var w = live.walker;
            var male = w.figure;
            var spawn = w.transform.position;
            var start = live.mount.transform.position;
            var yaw = w.transform.eulerAngles.y;
            live.follow.handsOff = true;
            live.follow.pitch = 10;
            live.follow.distance = 4.6f;
            pad = InputSystem.AddDevice<Gamepad>();
            Time.captureDeltaTime = 1f / 30;
            using var output = new StreamWriter(Path.Combine(destination, "play.csv"));
            samples = output;
            samples.WriteLine("actor,action,frame,clip,drawn,mounted,speed,hips,footL,footR,lowestMeshAboveRoad");
            foreach (var fig in new[] { male, female })
            {
                actor = fig == male ? "male" : "female";
                if (fig == female)
                {
                    var root = new GameObject("Female").transform;
                    root.SetParent(w.transform, false);
                    fig.transform.SetParent(root, false);
                    fig.transform.localPosition = male.transform.localPosition;
                    fig.transform.localScale = male.transform.localScale;
                    fig.gameObject.SetActive(true);
                    w.SetFigure(fig);
                    male.gameObject.SetActive(false);
                }
                w.Teleport(spawn, yaw);
                live.mount.transform.position = start;
                live.follow.yaw = yaw;
                yield return Play("idle", 18);
                yield return Play("walk", 16, .8f);
                yield return Play("run", 17, 1, true);
                yield return Play("stop", 12);
                yield return Play("draw", 48, button:GamepadButton.North);
                yield return Play("strike", 29, .6f, button:GamepadButton.RightTrigger);
                yield return Play("recover", 12);
                yield return Play("sheathe", 54, button:GamepadButton.North);
                w.Teleport(spawn, yaw);
                yield return Play("mount", 40, button:GamepadButton.South);
                yield return Play("mountedIdle", 40);
                yield return Play("trot", 21, .8f);
                yield return Play("gallop", 20, 1, true);
                yield return Play("halt", 16);
                yield return Play("mountedDraw", 48, button:GamepadButton.North);
                yield return Play("mountedStrike", 29, .65f, button:GamepadButton.RightTrigger);
                yield return Play("mountedSheathe", 54, button:GamepadButton.North);
                yield return Play("dismount", 24, button:GamepadButton.South);
                yield return Play("resume", 16, .8f);
            }
            InputSystem.RemoveDevice(pad);
            File.WriteAllText(Path.Combine(destination, "result.txt"), $"{failures} failures");
            Application.Quit(failures == 0 ? 0 : 1);
        }

        IEnumerator Play(string action, int frames, float move = 0, bool run = false, GamepadButton? button = null)
        {
            var w = live.walker;
            var hips = Figure.Find(w.figure.transform, "Hips");
            var left = Figure.Find(w.figure.transform, "LeftFoot");
            var right = Figure.Find(w.figure.transform, "RightFoot");
            var skin = w.figure.GetComponentInChildren<SkinnedMeshRenderer>();
            var origin = w.transform.position;
            bool attacked = false;
            float yaw = w.transform.eulerAngles.y;
            Vector2 direction = Vector2.up;
            if (action == "mount" || action == "strike") live.follow.yaw = yaw + 85;
            if (action == "trot" || action == "resume") live.follow.yaw = yaw;
            if (action == "gallop") live.follow.yaw = yaw - 75;
            if (action == "halt") live.follow.yaw = yaw + 145;
            direction = Quaternion.Euler(0, 0, live.follow.yaw - yaw) * Vector2.up;
            for (int i = 0; i < frames; i++)
            {
                var state = new GamepadState { leftStick = direction * move };
                if (run) state = state.WithButton(GamepadButton.LeftStick);
                if (i == 0 && button.HasValue)
                {
                    if (button == GamepadButton.RightTrigger) state.rightTrigger = 1;
                    else state = state.WithButton(button.Value);
                }
                InputSystem.QueueStateEvent(pad, state);
                yield return null;
                yield return new WaitForEndOfFrame();
                float floor = w.transform.position.y;
                attacked |= w.figure.TargetClip == "SwordCut1";
                if (w.riding && action != "mount" &&
                    (hips.position.y - floor < 1.25f || Mathf.Min(left.position.y,right.position.y) - floor < .38f))
                    Debug.LogError("Seat lost " + actor + action);
                skin.BakeMesh(baked, true);
                baked.GetVertices(points);
                var matrix = skin.transform.localToWorldMatrix;
                float low = float.PositiveInfinity;
                foreach (var vertex in points) low = Mathf.Min(low, matrix.MultiplyPoint3x4(vertex).y);
                float clearance = low - floor - w.GroundOffset;
                if (!w.riding && clearance < -.015f) Debug.LogError($"Boot below ground {actor} {action} {i} {clearance:F3}");
                if (i > 4 && (action == "walk" || action == "idle" || action == "resume") && clearance > .035f)
                    Debug.LogError($"Boot hovering {actor} {action} {i} {clearance:F3}");
                samples.WriteLine(System.FormattableString.Invariant($"{actor},{action},{i},{w.figure.TargetClip},{w.Drawn},{w.riding != null},{w.Speed:F3},{hips.position.y-floor:F3},{left.position.y-floor:F3},{right.position.y-floor:F3},{clearance:F3}"));
                if (i == 3 || i == frames/2 || i == frames - 1)
                    Capture($"{actor}_{action}_{i:D2}");
            }
            samples.Flush();
            if ((action == "strike" || action == "mountedStrike") && !attacked) Debug.LogError("Missing strike " + actor + action);
            if ((action == "mount" && !w.riding) || (action == "dismount" && w.riding)) Debug.LogError("Mount toggle failed " + actor);
            if (action == "idle" && Vector3.Distance(origin,w.transform.position) > .25f) Debug.LogError("Spawn drop " + actor);
            if ((action == "walk" || action == "run" || action == "trot" || action == "gallop") &&
                Vector3.Distance(origin,w.transform.position) < .5f) Debug.LogError("No movement " + actor + action);
            Debug.Log($"Play {actor} {action} {w.figure.TargetClip} moved {Vector3.Distance(origin,w.transform.position):F2} {live.note}");
        }
    }
}
