// The beasts in the pens of the sects: three that the game already has, tame, in the beast yard of Azure Peak and in the kennels of the Myriad
// Beast sect. They stand about, feed, drink at the stone trough, lie in the straw side of the yard and sleep there at night, and get up and look round when one comes close.
//
// To be seen only: they are on no hunting ground, cannot be struck and give nothing. What one can do at the yard's bench is as before.
// The yard is the kit's (art/blender/steamkit/sect.py, beast_yard), 18 by 13 m, its gateway towards the front. -emptypens leaves them out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Pens : MonoBehaviour
    {
        const float Comes = 62f, Goes = 75f, Deep = 2.2f;
        enum Does { Stands, Feeds, Lies }
        sealed class One { public string kind; public Vector2 at; public float turn; public bool drinks; public Beast beast; public ResourceRequest coming; public Does does; public float until, yaw; public bool roused; }
        // To the side and out towards the gateway, from the middle of the yard, and which way they face. The second stands at the trough, on whichever side that is.
        static readonly Vector3[] Spots = { new Vector3(3.4f, 0.1f, 200f), new Vector3(-4.9f, -0.5f, 70f), new Vector3(0.7f, -1.3f, 20f) };
        One[] all; string here = ""; Vector3 middle; Quaternion turned; float next; SaveKeeper keeper;

        public static Pens Here { get; private set; }
        /// <summary>For the checks and for measuring.</summary>
        [NonSerialized] public bool none;
        public int Many { get { int n = 0; if (all != null) foreach (var o in all) if (o.beast != null) n++; return n; } }
        public Beast At(int i) { return all != null && i < all.Length ? all[i].beast : null; }
        public bool Lying(int i) { return all != null && all[i].beast != null && all[i].does == Does.Lies && !all[i].roused; }
        public bool Drinks { get; private set; }

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null || Route.Flag("-emptypens")) return;
            var go = new GameObject("Pens"); DontDestroyOnLoad(go); Here = go.AddComponent<Pens>();
        }
        void OnDestroy() { if (Here == this) Here = null; }

        /// <summary>The yard of the land one is in: its middle, and which way its gateway looks.</summary>
        internal bool Yard(string land, out Vector3 at, out float yaw)
        {
            at = Vector3.zero; yaw = 0f;
            if (land == "azureFoothills") { var s = Sites.Here != null ? Sites.Here.Find("bench_beastTaming") : null; if (s == null) return false; at = s.at; var d = s.stand - s.at; d.y = 0f; if (d.sqrMagnitude < 1f) return false; yaw = Beings.Yaw(d); return true; }
            if (land != "venomJungle") return false; if (keeper == null) keeper = FindAnyObjectByType<SaveKeeper>(); var p = keeper != null ? keeper.Spot(land, "mbYard") : null; if (p == null) return false;
            at = p.centre; var o = p.at - p.centre; o.y = 0f; if (o.sqrMagnitude < 1f) return false; yaw = Beings.Yaw(o); return true;
        }

        static readonly string[] Azure = { "stonehornRam", "cloudCrane", "spiritRabbit" }, Myriad = { "ironbackBoar", "stonehornRam", "mirageFox" };

        void Update()
        {
            if (Time.time >= next)
            {
                next = Time.time + 0.5f; Vector3 you; string land = !none && Beings.You(out you) ? TileStreamer.HereId ?? "" : ""; float yaw; if (land != here) { Empty(); here = land; }
                if ((land == "azureFoothills" || land == "venomJungle") && Beings.You(out you) && Yard(land, out middle, out yaw))
                {
                    float off = Beings.Flat(you, middle); if (off > Goes) Empty(); else if (all != null || off < Comes) { turned = Quaternion.Euler(0f, yaw, 0f); if (all == null) Set(land == "azureFoothills" ? Azure : Myriad); foreach (var o in all) if (o.beast == null) Bring(o); }
                }
            }
            if (all == null) return; Vector3 me; if (!Beings.You(out me)) return; float hour = DayClock.Now != null ? DayClock.Now.hour : 12f; foreach (var o in all) if (o.beast != null) Live(o, me, hour);
        }

        void Set(string[] kinds) { all = new One[Spots.Length]; for (int i = 0; i < all.Length; i++) all[i] = new One { kind = kinds[i], at = new Vector2(Spots[i].x, Spots[i].y), turn = Spots[i].z, drinks = i == 1 }; Drinks = false; }
        void Empty() { if (all != null) foreach (var o in all) if (o.beast != null) Destroy(o.beast.gameObject); all = null; }

        Vector3 Spot(float side, float out_) { return middle + turned * new Vector3(side, 0f, out_); }

        void Bring(One o)
        {
            if (o.coming == null) o.coming = Resources.LoadAsync<GameObject>("Monsters/" + o.kind); if (!o.coming.isDone) return; var made = o.coming.asset as GameObject; if (made == null) return; var b = made.GetComponent<Beast>();
            var world = TileStreamer.World; if (world != null && !world.ReadyRound(middle, 14f)) return; float small = Mathf.Min(1f, Deep / Mathf.Max(0.1f, b.deep)), half = b.deep * small * 0.5f; Vector3 at; Drinking(o, half);
            var p = Spot(o.at.x, o.at.y); if (!Beings.Ground(p, 1.6f, 1.6f, false, out at) || Physics.CheckSphere(at + Vector3.up * (b.half * small + 0.35f), b.half * small, Beings.Solid, QueryTriggerInteraction.Ignore) || !Beings.Unseen(at)) return;
            var go = Instantiate(made, at, Quaternion.identity, transform); go.name = o.kind; go.transform.localScale = made.transform.localScale * small; o.beast = go.GetComponent<Beast>(); o.yaw = turned.eulerAngles.y + o.turn; go.transform.rotation = Quaternion.Euler(0f, o.yaw, 0f); o.until = 0f;
        }

        /// <summary>The trough stands along one side; the yard may be built mirrored, so both are looked at. Where neither is found they stand where they are told.</summary>
        void Drinking(One o, float half)
        {
            if (!o.drinks || Drinks) return;
            foreach (float s in new[] { -1f, 1f })
            {
                Vector3 floor, top; if (!Beings.Ground(Spot(s * 5.6f, 0.2f), 1.6f, 1.6f, false, out floor) || !Beings.Ground(Spot(s * 7.75f, 0.2f), 1.6f, 1.6f, false, out top)) continue; float high = top.y - floor.y; if (high < 0.45f || high > 1f) continue;
                o.at = new Vector2(s * (7.2f - half), 0.2f); o.turn = s * 90f; Drinks = true; return;
            }
        }

        void Live(One o, Vector3 you, float hour)
        {
            var b = o.beast; bool night = hour >= 20.5f || hour < 5.3f; float off = Beings.Flat(you, b.transform.position), want = turned.eulerAngles.y + o.turn; o.roused = off < (o.roused ? 5.5f : night ? 2.8f : 4.2f);
            if (o.roused) { b.Low(0f); b.Travel(0f, false); want = Beings.Yaw(you - b.transform.position); }
            else
            {
                if (Time.time >= o.until) { float r = UnityEngine.Random.value; o.does = night ? Does.Lies : r < 0.35f ? Does.Stands : r < (o.drinks ? 0.95f : 0.7f) ? Does.Feeds : Does.Lies; o.until = Time.time + (night ? 6f : 14f + 26f * UnityEngine.Random.value); }
                b.Low(o.does == Does.Lies ? 1f : 0f); b.Travel(0f, o.does == Does.Feeds);
            }
            float turn = Mathf.DeltaAngle(o.yaw, want); if (Mathf.Abs(turn) < 0.5f) return; o.yaw = Mathf.MoveTowardsAngle(o.yaw, want, Mathf.Min(70f, Mathf.Abs(turn) * 2.5f) * Time.deltaTime); b.transform.rotation = Quaternion.Euler(0f, o.yaw, 0f);
        }

        /// <summary>For the check: all of them at this now.</summary>
        internal void Now(bool lie) { if (all != null) foreach (var o in all) { o.does = lie ? Does.Lies : Does.Feeds; o.until = Time.time + 30f; } }
    }
}
