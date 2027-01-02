// Old Xin's letter cart goes from stop to stop (E327.1). Where it stands is the engine's to say, a new stop on a new day, and nobody was ever seen to come or go. Now he takes it away when his day there is over, at six
// in the evening: one sees him push it off along his way out, down to the road and on; and in the morning he comes up the same way to where he stands that day. His big cart of sacks stays by the road, with what one
// reads on it. The cart that stands there is gone while he has it, and is never seen to go: only once nobody looks.
//
// Nothing is asked of the engine and nothing saved; his hours and his errands stay as they are. -lettercartstays leaves it standing.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class TownWalkers
    {
        const string LetterLand = "fallenBattlefield", LetterPlace = "fallenBattlefield:letterCart"; const float Packs = 18.05f, Sets = 6.9f; static readonly bool letterStays = Route.Flag("-lettercartstays");
        /// <summary>His way out from each stop to the nearest road, and some of that: east, north (the stops of shared/world/spots, the roads of World/Regions).</summary>
        static readonly (string stop, float[] en)[] LetterWays =
        {
            ("pang", new[] { 3407f, -3996f, 3412f, -3994f, 3424f, -3970f, 3424f, -3930f, 3452f, -3898f, 3452f, -3874f, 3536f, -3794f }),
            ("well", new[] { 3862f, -4050f, 3886f, -3958f, 3776f, -3930f, 3700f, -3884f }),
            ("rest", new[] { 2468f, -3889f, 2458f, -3877f, 2500f, -3845f, 2560f, -3800f }),
            ("order", new[] { 2899f, -3229f, 2760f, -3246f }),
        };
        string letterStop = ""; One goes, comes; Transform cart; Changed stands; bool taken; Vector3 cartAt;

        /// <summary>For the check: his cart while he pushes it, himself, and whether the one that stands at the stop is gone.</summary>
        internal Transform Pushes { get { return cart != null && cart.gameObject.activeSelf ? cart : null; } }
        internal Transform Xin { get { return goes != null && goes.body.Here ? goes.body.t : comes != null && comes.body.Here ? comes.body.t : null; } }
        internal bool Taken { get { return stands != null && taken; } }
        internal string LetterStop { get { return letterStop; } }

        /// <summary>Four times a second: which stop it is today, and whether the cart stands there or is under way.</summary>
        void Letters(string land)
        {
            if (letterStays) return; var p = land == LetterLand ? School.Named(LetterPlace) : null; var clock = DayClock.Now; if (p == null || p.stop.Length == 0 || clock == null) { if (letterStop.Length > 0) NoLetters(); return; }
            if (p.stop != letterStop || goes == null) { NoLetters(); letterStop = p.stop; Way w = null; foreach (var one in LetterWays) if (one.stop == letterStop) w = LetterWay(one.en); if (w == null) return; float takes = w.length / (Pace * clock.HourSeconds); goes = new One { way = w, leaves = Packs, lane = 0f, body = new Beings.Body("oldMan") }; comes = new One { way = w, back = true, leaves = Sets - takes, lane = 0f, body = new Beings.Body("oldMan") }; }
            if (stands == null) { taken = false; foreach (var c in Changed.All) if (c.place == LetterPlace && c.id == "letterCart#1" && Beings.Flat(c.transform.position, p.middle) < 30f) stands = c; if (stands == null) return; }
            bool away = !DayClock.Within(clock.hour, Sets, Packs), under = goes.body.Here || comes.body.Here; if (away != taken && Beings.Unseen(stands.transform.position) && (away || !under)) { taken = away; stands.Veil(taken); }
            bool there = false; foreach (var q in p.people) if (q.body != null) there = true; bool may = taken && !there; // never two of him, nor of his cart
            May(goes, may); May(comes, may);
        }
        void May(One o, bool may) { bool has = all.Contains(o); if (may && !has) { o.held = 0f; o.shutTill = -1f; all.Add(o); } else if (!may && has && !o.body.Here) all.Remove(o); }
        void NoLetters() { foreach (var o in new[] { goes, comes }) if (o != null) { o.body.Go(); all.Remove(o); } goes = comes = null; letterStop = ""; if (stands != null) stands.Veil(false); stands = null; taken = false; if (cart != null) cart.gameObject.SetActive(false); }

        static Way LetterWay(float[] en)
        {
            var w = new Way { land = LetterLand, from = "letterCart", to = "road", p = new Vector3[en.Length / 2], gone = new float[en.Length / 2] }; for (int i = 0; i < w.p.Length; i++) { w.p[i] = new Vector3(-en[i * 2], 0f, -en[i * 2 + 1]); if (i > 0) w.gone[i] = w.length += Vector3.Distance(w.p[i - 1], w.p[i]); } return w;
        }

        /// <summary>After they have walked: it goes before him, on the ground, and its handles come back to his hands.</summary>
        void Pushed()
        {
            var t = Xin; if (t == null) { if (cart != null && cart.gameObject.activeSelf) cart.gameObject.SetActive(false); return; }
            if (cart == null) { var go = new GameObject("Xin's letter cart"); go.transform.SetParent(transform, false); go.AddComponent<MeshFilter>().sharedMesh = HandMesh.Get("cart handcart", School.CartHand); go.AddComponent<MeshRenderer>().sharedMaterial = HandMesh.Paint; cart = go.transform; cart.gameObject.SetActive(false); }
            var f = t.forward; f.y = 0f; f.Normalize(); Vector3 on, fore; var at = t.position + f * 1.75f; if (!Beings.Ground(at, 0.9f, 1.3f, false, out on)) on = new Vector3(at.x, t.position.y, at.z); if (!Beings.Ground(at + f * 0.5f, 0.9f, 1.3f, false, out fore)) fore = on + f * 0.5f;
            bool first = !cart.gameObject.activeSelf; if (first) { cart.gameObject.SetActive(true); cartAt = on; } cartAt = new Vector3(on.x, first ? on.y : Mathf.MoveTowards(cartAt.y, on.y, 1.5f * Time.deltaTime), on.z); var slope = fore - on; slope.y = Mathf.Clamp(slope.y, -0.2f, 0.2f);
            cart.SetPositionAndRotation(cartAt, Quaternion.LookRotation(-(slope.sqrMagnitude > 0.01f ? slope : f))); // its handles are at its front end, and he is behind them
        }
    }
}
