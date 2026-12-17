// A line in the water: hold to aim and let go to cast, watch the float, strike when it goes under, draw the fish in and swing it ashore.
// The order of it is HandLine (HandRound.cs). The float goes under only when the engine has already given the fish, so one cannot
// be missed: a slow hand finds it has hooked itself.
using System.Collections.Generic;
using AscendantDao.Crossplay;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class WaterScene : HandScene
    {
        const float RodLong = 2.3f, Least = 2.5f, Most = 10f, Turn = 55f;
        const int Links = 12;
        /// <summary>Each fish: its back, its belly, its length in metres (data/fishing.ts has the rest of it).</summary>
        static readonly Dictionary<string, string[]> Fish = new Dictionary<string, string[]>
        {
            { "stream_minnow", new[] { "#8a9aa0", "#dfe4dc", "0.14" } }, { "jade_carp", new[] { "#5fae8c", "#dcebdc", "0.36" } }, { "willow_perch", new[] { "#7d8a4a", "#e6dfb4", "0.26" } }, { "moon_koi", new[] { "#e9edf2", "#f4c9a0", "0.42" } }, { "mud_eel", new[] { "#5a4a38", "#a08c68", "0.5" } },
            { "venomfin", new[] { "#6a4a86", "#b6d05a", "0.3" } }, { "silver_mackerel", new[] { "#5f86a0", "#eef2f4", "0.34" } }, { "tide_dragonfish", new[] { "#2f7a86", "#f0c070", "0.55" } }, { "abyss_lanternfish", new[] { "#2c3350", "#8fd0e8", "0.3" } }, { "star_whale_fry", new[] { "#3f4a86", "#c9d4f4", "0.7" } },
        };

        Transform bobber, mark, caught, creel; LineRenderer line; readonly Vector3[] links = new Vector3[Links]; MaterialPropertyBlock glow;
        Vector3 spot, from, landed; float level, raise = 30f, yaw, dip, nibble, kick, caughtLong; bool wet, swung, down;

        public override bool OnLine { get { return true; } }
        public override string Pose { get { return Motions.Own(w.Walker.figure, Act.HoldRod) ? Motions.Table[Act.HoldRod].clip : null; } }

        public override string Word(HandRound.Phase p)
        {
            switch (w.Line.Now)
            {
                case HandLine.Stage.Aim: return w.Line.Aiming ? "Let go to cast" : "Hold to aim the cast";
                case HandLine.Stage.Bite: return "Strike now";
                case HandLine.Stage.Draw: return "Draw it in";
                case HandLine.Stage.Land: return "";
                default: return "Watch the float";
            }
        }
        /// <summary>The key does nothing while one only waits.</summary>
        public override bool Asks { get { return w.Line.Now == HandLine.Stage.Aim || w.Line.Now == HandLine.Stage.Bite || w.Line.Now == HandLine.Stage.Draw; } }

        public override void Build()
        {
            var rod = w.Put("Rod", HandMesh.Get("rod", h =>
            {
                var cane = Ink("#a98f55"); float y = -0.3f; for (int i = 0; i < 6; i++) { float b = y + (RodLong + 0.3f) / 6f; h.Rod(new Vector3(0, y, 0), new Vector3(0, b, 0), 0.015f - 0.0021f * i, 0.0135f - 0.0021f * i, i % 2 == 0 ? cane : Dim(cane, 0.9f), Dim(cane, 0.7f), 6); y = b; }
                h.Rod(new Vector3(0, -0.12f, 0), new Vector3(0, 0.1f, 0), 0.018f, 0.018f, Ink(Cord));
            }));
            w.arms.right.tool = rod; w.toolLength = RodLong; InHand(rod);
            bobber = w.Put("Float", HandMesh.Get("float", h => h.Turned(Vector3.zero, Ink("#efe6d2"), 7, new Vector2(0, -0.035f), new Vector2(0.022f, -0.012f), new Vector2(0.026f, 0.006f)).Turned(Vector3.zero, Ink("#c8402e"), 7, new Vector2(0.026f, 0.006f), new Vector2(0.017f, 0.035f), new Vector2(0, 0.045f)).Rod(new Vector3(0, 0.04f, 0), new Vector3(0, 0.11f, 0), 0.003f, 0.003f, Ink("#c8402e"))));
            mark = w.Put("Aim", HandMesh.Get("aim", h => { var c = Ink("#f2ead2", 1f); for (int i = 0; i < 24; i++) { float a = i * Mathf.PI / 12f, b = (i + 0.62f) * Mathf.PI / 12f; Vector3 p = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)), q = new Vector3(Mathf.Cos(b), 0, Mathf.Sin(b)); h.Quad(p * 0.3f, p * 0.335f, q * 0.335f, q * 0.3f, c); } }));
            mark.gameObject.SetActive(false); Glow(mark, new Color(0.55f, 0.52f, 0.42f)); mark.GetComponent<MeshRenderer>().shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off;
            caught = w.Put("Fish", null); caught.gameObject.SetActive(false);
            creel = w.Put("Creel", PatchScene.BasketMesh); Vector3 f; var at = From(0.1f, 0.62f, 0f); creel.SetPositionAndRotation(HandWork.Floor(at, out f, 0.8f, 1.2f) ? f : at, Quaternion.Euler(0, Body.eulerAngles.y, 0));
            var go = new GameObject("Line"); go.transform.SetParent(w.Root, false); line = go.AddComponent<LineRenderer>(); line.sharedMaterial = HandMesh.Paint; line.widthMultiplier = 0.006f; line.positionCount = Links; line.useWorldSpace = true; line.generateLightingData = true; line.numCapVertices = 0; line.startColor = line.endColor = new Color(0.8f, 0.8f, 0.76f, 0.25f);
            line.shadowCastingMode = UnityEngine.Rendering.ShadowCastingMode.Off; line.receiveShadows = false; glow = new MaterialPropertyBlock(); glow.SetColor(HandMesh.Glow, new Color(0.4f, 0.4f, 0.38f)); line.SetPropertyBlock(glow);
            yaw = Body.eulerAngles.y; Aim(0.5f); bobber.position = From(1.2f, 0.1f, 0.9f);
            HandSound.Ready(HandSound.Of.Plop, HandSound.Of.Splash, HandSound.Of.Reel, HandSound.Of.Rustle);
        }

        // ------------------------------------------------------------ where the water is

        /// <summary>The water at a distance along the aim, or the nearest to it that there is.</summary>
        void Aim(float reach)
        {
            float want = Mathf.Lerp(Least, Most, reach); var way = Quaternion.Euler(0, yaw, 0) * Vector3.forward; wet = false;
            for (int i = 0; i < 16 && !wet; i++)
            {
                float d = want + (i + 1) / 2 * 0.6f * ((i & 1) == 0 ? 1f : -1f); if (d < 1.4f || d > 14f) continue; var p = Body.position + way * d; bool molten; float over = Waters.Over(p, out molten); if (molten || over < Body.position.y - 6f || over > Body.position.y + 0.4f) continue;
                Vector3 bed; if (HandWork.Floor(p, out bed, over - p.y + 0.5f, 8f) && bed.y > over - 0.12f) continue; // the bank, or a stone in it
                spot = new Vector3(p.x, over, p.z); level = over; wet = true;
            }
            if (wet) return; spot = Body.position + way * Mathf.Min(want, 4f); spot.y = level = Body.position.y - 0.5f;
        }

        Mesh FishMesh(string id, out float length)
        {
            string[] c; if (!Fish.TryGetValue(id, out c)) c = new[] { "#7a8a90", "#dfe4dc", "0.24" }; float l = length = float.Parse(c[2], System.Globalization.CultureInfo.InvariantCulture); bool eel = id == "mud_eel";
            return HandMesh.Get("fish " + id, h =>
            {
                Color back = Ink(c[0]), belly = Ink(c[1]); float deep = eel ? 0.1f : 0.3f, wide = eel ? 0.09f : 0.15f; const int N = 7, R = 8; var ring = new Vector3[(N + 1) * R];
                for (int i = 0; i <= N; i++) { float t = i / (float)N, fat = Mathf.Pow(Mathf.Sin(Mathf.PI * Mathf.Clamp01(0.06f + 0.88f * Mathf.Pow(t, 0.75f))), 0.8f); for (int k = 0; k < R; k++) { float a = k * Mathf.PI * 2f / R; ring[i * R + k] = new Vector3(Mathf.Cos(a) * wide * fat, Mathf.Sin(a) * deep * fat * 0.5f, 0.5f - t * 0.82f) * l; } }
                for (int i = 0; i < N; i++) for (int k = 0; k < R; k++) { int n = (k + 1) % R; h.Quad(ring[i * R + k], ring[i * R + n], ring[(i + 1) * R + n], ring[(i + 1) * R + k], k >= 4 ? belly : back); }
                Vector3 t0 = new Vector3(0, 0, -0.3f) * l; h.Tri(t0, new Vector3(0, 0.16f, -0.5f) * l, new Vector3(0, 0.02f, -0.42f) * l, Dim(back, 0.85f)); h.Tri(t0, new Vector3(0, 0.02f, -0.42f) * l, new Vector3(0, -0.14f, -0.5f) * l, Dim(back, 0.85f));
                if (!eel) { h.Tri(new Vector3(0, 0.13f, 0.14f) * l, new Vector3(0, 0.25f, -0.06f) * l, new Vector3(0, 0.1f, -0.14f) * l, Dim(back, 0.85f)); h.Tri(new Vector3(0.06f, -0.02f, 0.2f) * l, new Vector3(0.17f, -0.1f, 0.06f) * l, new Vector3(0.06f, -0.07f, 0.1f) * l, belly); h.Tri(new Vector3(-0.06f, -0.02f, 0.2f) * l, new Vector3(-0.06f, -0.07f, 0.1f) * l, new Vector3(-0.17f, -0.1f, 0.06f) * l, belly); }
                h.Lump(new Vector3(0.05f, 0.035f, 0.38f) * l, Vector3.one * (0.035f * l), Ink("#1c1a1a"), 1).Lump(new Vector3(-0.05f, 0.035f, 0.38f) * l, Vector3.one * (0.035f * l), Ink("#1c1a1a"), 2);
            });
        }

        // ------------------------------------------------------------ the throw, the wait, the fish

        Vector3 Tip { get { var t = w.arms.right.tool; return t.position + t.up * RodLong; } }

        public override void Line(HandLine.Stage was, float dt)
        {
            var l = w.Line; var now = l.Now; float t = l.Since; bool fresh = now != was;
            if (now == HandLine.Stage.Aim)
            {
                // They turn with the view while they aim, so the cast goes where one looks.
                if (l.Aiming) { float look = Mathf.DeltaAngle(site.yaw, w.Rig.follow.yaw); yaw = site.yaw + Mathf.Clamp(look, -Turn, Turn); }
                Aim(l.Reach);
            }
            Body.rotation = Quaternion.RotateTowards(Body.rotation, Quaternion.Euler(0, yaw, 0), 240f * dt);
            mark.gameObject.SetActive(l.Aiming && wet); if (l.Aiming) mark.SetPositionAndRotation(spot + Vector3.up * 0.03f, Quaternion.Euler(0, Time.time * 40f, 0));
            float want = 32f;
            switch (now)
            {
                case HandLine.Stage.Aim: want = l.Aiming ? 60f + 55f * l.Reach : 48f; swung = false; down = false; dip = 0f; break;
                case HandLine.Stage.Throw:
                    if (fresh) { w.Perform(Act.Cast); HandSound.Play(HandSound.Of.Reel, 0.3f, 1.2f); }
                    want = t < 0.16f ? 120f : 18f; if (!swung && t >= Let) { swung = true; from = Tip; }
                    if (swung && !down)
                    {
                        float k = Mathf.Clamp01((t - Let) / (HandLine.Flight - Let)); bobber.position = Vector3.Lerp(from, spot, k) + Vector3.up * (Mathf.Sin(k * Mathf.PI) * (0.5f + 0.09f * Vector3.Distance(from, spot)));
                        if (k >= 1f) { down = true; kick = 1f; HandSound.Play(HandSound.Of.Plop, 0.45f); Ring(0.5f); w.bits.Throw(HandBits.Sort.Drops, spot, Vector3.up * 1.3f, 0.6f, 0.25f, 0.012f, 0.6f, Foam, Foam, level); }
                    }
                    break;
                case HandLine.Stage.Wait:
                    down = true; // the fish noses at it as the time comes near
                    if (w.Part > 0.62f && Time.time > nibble) { nibble = Time.time + Random.Range(0.7f, 1.5f); kick = 0.45f; Ring(0.22f); }
                    break;
                case HandLine.Stage.Bite:
                    if (fresh) { HandSound.Play(HandSound.Of.Splash, 0.35f, 1.25f); Ring(0.7f); w.bits.Throw(HandBits.Sort.Drops, spot, Vector3.up * 1.6f, 0.7f, 0.4f, 0.013f, 0.7f, Foam, Foam, level); }
                    dip = Mathf.MoveTowards(dip, 0.16f + 0.05f * Mathf.Sin(Time.time * 23f), dt * 1.6f); if (Time.time > nibble) { nibble = Time.time + 0.45f; Ring(0.4f); }
                    break;
                case HandLine.Stage.Draw:
                    if (fresh) { w.Perform(Act.StrikeFish); HandSound.Play(HandSound.Of.Splash, l.Sure ? 0.55f : 0.4f); w.bits.Throw(HandBits.Sort.Drops, spot, Vector3.up * 2.2f, 0.75f, l.Sure ? 0.8f : 0.5f, 0.015f, 0.8f, Foam, Foam, level); pull = -1; }
                    if (l.Pulling > 0f && pull != l.Pulls) { pull = l.Pulls; if (pull > 0) w.Perform(Act.PullLine); HandSound.Play(HandSound.Of.Reel, 0.35f); if (pull > 0) w.bits.Throw(HandBits.Sort.Drops, bobber.position, Vector3.up * 1.5f, 0.8f, 0.35f, 0.013f, 0.6f, Foam, Foam, level); }
                    want = 62f + 22f * Mathf.Sin(l.Pulling * Mathf.PI); dip = 0.1f; break;
                case HandLine.Stage.Land:
                    if (fresh) Ashore(); want = 78f - 30f * Mathf.Clamp01(t / HandLine.Landing); break;
            }
            kick = Mathf.MoveTowards(kick, 0f, dt * 1.8f); raise = Mathf.MoveTowards(raise, want, dt * (now == HandLine.Stage.Throw ? 620f : now == HandLine.Stage.Draw ? 260f : 120f)); Afloat(l, t);
            if (landedAt > 0f && Time.time > landedAt) { landedAt = -1f; caught.gameObject.SetActive(false); HandSound.Play(HandSound.Of.Rustle, 0.3f, 0.8f); }
        }

        const float Let = 0.28f; int pull; float landedAt = -1f;
        static readonly Color Foam = new Color(0.62f, 0.72f, 0.74f, 0f);
        void Ring(float size) { w.bits.Throw(HandBits.Sort.Rings, new Vector3(bobber.position.x, level, bobber.position.z), Vector3.up, 0f, 1f, size, 1.1f, Foam, Foam, level); }

        void Afloat(HandLine l, float t)
        {
            if (l.Now == HandLine.Stage.Aim || l.Now == HandLine.Stage.Throw && !swung) { var tip = Tip; var hang = tip + Vector3.down * 0.75f; bobber.position = Vector3.Lerp(bobber.position, hang, 1f - Mathf.Exp(-9f * Time.deltaTime)); bobber.rotation = Quaternion.identity; return; }
            if (!down) return; float bob = Mathf.Sin(Time.time * 2.1f) * 0.008f - kick * 0.05f * Mathf.Abs(Mathf.Sin(Time.time * 14f));
            if (l.Now == HandLine.Stage.Land) return;
            if (l.Now == HandLine.Stage.Draw)
            {
                // It fights: from side to side on the way in.
                var shore = Vector3.Lerp(spot, Edgewise(), 0.82f); var p = Vector3.Lerp(spot, shore, Mathf.SmoothStep(0f, 1f, l.Drawn)); p += Vector3.Cross(Vector3.up, (shore - spot).normalized) * (Mathf.Sin(Time.time * 6f) * 0.28f * (1f - l.Drawn)); p.y = level - dip + bob; bobber.position = p;
            }
            else bobber.position = new Vector3(spot.x, level + bob - dip, spot.z);
            bobber.rotation = Quaternion.Euler(Mathf.Sin(Time.time * 1.7f) * 7f + kick * 25f, 0, Mathf.Cos(Time.time * 1.3f) * 7f);
        }

        Vector3 Edgewise() { var p = Body.position + Body.forward * 1.1f; p.y = level; return p; }

        /// <summary>What was caught comes out of the water and over to the basket.</summary>
        void Ashore()
        {
            landed = bobber.position; HandSound.Play(HandSound.Of.Splash, 0.5f, 0.95f); w.Perform(Act.LandFish); w.bits.Throw(HandBits.Sort.Drops, landed, Vector3.up * 2.4f, 0.6f, 0.9f, 0.015f, 0.9f, Foam, Foam, level);
            caught.gameObject.SetActive(w.Fell > 0); if (w.Fell <= 0) return; // it got off the hook: the engine gave nothing
            string best = w.fallen[0].Key; foreach (var x in w.fallen) if (Fish.ContainsKey(x.Key)) best = x.Key; caught.GetComponent<MeshFilter>().sharedMesh = FishMesh(best, out caughtLong); landedAt = Time.time + HandLine.Landing * 0.92f;
        }

        // ------------------------------------------------------------ the rod and the line

        public override void Keep()
        {
            if (Pose != null || w.Performing) { w.restRight = w.restLeft = default(HandWork.Rest); return; }
            float a = raise * Mathf.Deg2Rad; var point = (Body.forward * Mathf.Cos(a) + Vector3.up * Mathf.Sin(a)).normalized; float back = Mathf.InverseLerp(60f, 120f, raise);
            w.restRight = new HandWork.Rest { at = From(0.3f - 0.12f * back, 0.14f, 1.1f + 0.24f * back), point = point, edge = Body.up, much = 1f }; w.restLeft = new HandWork.Rest { at = w.restRight.at - point * 0.2f, much = 1f };
        }

        public override void Late()
        {
            var l = w.Line; bool away = w.Away; line.enabled = !away; bobber.gameObject.SetActive(!away && l.Now != HandLine.Stage.Land); if (away) { mark.gameObject.SetActive(false); caught.gameObject.SetActive(false); return; }
            var tip = Tip; var end = bobber.position;
            if (l.Now == HandLine.Stage.Land)
            {
                float k = Mathf.Clamp01(l.Since / (HandLine.Landing * 0.85f)); var to = creel.position + Vector3.up * 0.16f; var p = Vector3.Lerp(landed, to, k) + Vector3.up * (Mathf.Sin(k * Mathf.PI) * 1.15f); end = p;
                caught.SetPositionAndRotation(p - Vector3.up * (caughtLong * 0.4f * (1f - k)), Quaternion.Euler(-80f + 70f * k, yaw + 90f + Mathf.Sin(Time.time * 26f) * 24f, 0)); bobber.position = p;
            }
            float slack = l.Now == HandLine.Stage.Draw || l.Now == HandLine.Stage.Land || l.Now == HandLine.Stage.Aim ? 0.01f : l.Now == HandLine.Stage.Bite ? 0.06f : 0.16f, far = Vector3.Distance(tip, end);
            for (int i = 0; i < Links; i++) { float k = i / (Links - 1f); var p = Vector3.Lerp(tip, end, k); p.y -= Mathf.Sin(k * Mathf.PI) * far * slack; links[i] = p; }
            line.SetPositions(links);
        }
    }
}
