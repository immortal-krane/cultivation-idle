// A course that is done where one stands, with the hands or by holding out: arrows, a held breath, a fine cut, a rhythm (src/data/steamWorks.ts,
// CourseHand). Its marks lie on one spot, and each of them is one round of a small game (Core/HandGame.cs, where the rules are). A round that is made
// is told to the engine as a mark, and one that is not as the word that ends the course, which is its result.
//
// All four look the same: one bar, a band on it between two posts, and a point that moves. In the band the point is broader and its post stands taller, so that nobody has
// to tell colours apart; the beat is heard as well as seen. Interact or the strike key plays (E, the left mouse button, A, the right trigger), and Dodge ends it.
using UnityEngine;
using UnityEngine.UI;

namespace AscendantDao.Game
{
    public sealed partial class Errand
    {
        string hand = ""; HandGame game; int round = -1; Vector3? began; bool held_;
        RectTransform board, band, point, breath, left; Text heading, how; Image pointed; bool pads; string headed = "";
        const float Long = 640f;

        /// <summary>A course by hand is in hand, at a place that is here.</summary>
        bool ByHand { get { return hand.Length > 0 && ByMarks; } }
        bool Playing { get { return game != null; } }

        /// <summary>Slower, and with wider bands, for whoever has asked for a calm picture or for work that does itself.</summary>
        static float Ease { get { return Settings.WorkByItself || Settings.CalmCamera ? 0.65f : 1f; } }

        /// <summary>They stand where it is done: at its first mark, or, where the plan has none for it, anywhere in the place. Once begun, where they began.</summary>
        bool AtHand(Vector3 you)
        {
            if (!ByHand || open.Count == 0 || Telling || !Afoot || walker.frozen && !Playing || Acts.Working || Flute.Out || Ferry.Near != null) return false;
            return near != null || (did > 0 && began.HasValue ? Flat(began.Value, you) < 5f : goal == null && Flat(spot.at, you) <= Mathf.Max(spot.reach, 12f));
        }
        string BeginWord { get { return hand == "aim" ? "Take aim" : hand == "breath" ? "Get ready to hold your breath" : hand == "steady" ? "Hold still" : "Listen for the beat"; } }

        void BeginHand()
        {
            game = new HandGame(hand == "aim" ? HandKind.Aim : hand == "breath" ? HandKind.Breath : hand == "steady" ? HandKind.Steady : HandKind.Tap); round = -1; held_ = false; began = walker.transform.position; walker.frozen = true;
            if (walker.Drawn) walker.ToggleSword(); if (goal != null && Flat(goal.at, walker.transform.position) < 60f && !float.IsNaN(goal.yaw)) walker.Teleport(walker.transform.position, goal.yaw);
        }

        /// <summary>Whatever it was, it is over: the body is their own again.</summary>
        void StopHand() { if (board != null && board.gameObject.activeSelf) board.gameObject.SetActive(false); if (game == null) return; game = null; round = -1; if (walker != null) walker.frozen = false; }

        /// <summary>The word for a round that went wrong, or for having had enough: a course that has two has the first for the one and the last for the other.</summary>
        string Lost(bool gave) { string word = null; if (spoils != null) foreach (var w in spoils) if (!Laid(w)) { if (word == null || gave) word = w; if (!gave) break; } return word ?? "left"; }

        /// <summary>Each picture, while a course by hand is in hand.</summary>
        void Hands(Vector3 you)
        {
            if (!Playing)
            {
                if (did > 0 && began.HasValue && !Telling && Flat(began.Value, you) > 9f) { began = null; Tell(Lost(true), true); } // gone off in the middle of it: as far as that it was
                return;
            }
            if (rig.Holding || Ferry.Sailing || !walker.enabled || walker.Flying || walker.riding != null) { StopHand(); return; } if (Telling) { Shown(); return; }
            if (round != did) { round = did; held_ = false; game.Begin(did, of, Ease, (uint)(System.Environment.TickCount | 1)); }
            var c = rig.controls; if (c == null || !c.World.enabled) return; bool pressed = c.Interact.WasPressedThisFrame() || c.Strike.WasPressedThisFrame(), held = c.Interact.IsPressed() || c.Strike.IsPressed();
            if (c.Dodge.WasPressedThisFrame()) { bool any = did > 0; StopHand(); if (any) Tell(Lost(true), true); return; }
            var came = game.Step(Time.deltaTime, pressed, held, c.Move.ReadValue<Vector2>().x);
            if (game.Beat) HandSound.Play(HandSound.Of.Tap, game.Counts ? 0.75f : 0.45f, game.Counts ? 1f : 0.75f); if (held && !held_ && hand == "breath" && !game.Waits) HandSound.Play(HandSound.Of.Blow, 0.3f, 0.7f); held_ = held;
            Shown(); if (came == HandCame.Nothing) return;
            if (came == HandCame.Made) { round = -1; HandSound.Play(HandSound.Of.Chime, 0.4f, 0.9f + 0.04f * did); Tell(open[0]); return; } // should it not have counted, the same round begins again
            HandSound.Play(HandSound.Of.Tap, 0.6f, 0.5f); StopHand(); Tell(Lost(came == HandCame.GaveIn), true);
        }

        /// <summary>A page or a menu is open, or something is after them. The round begins afresh after a menu; before a beast it is over, with the marks they have.</summary>
        void HoldHand(bool hunted) { if (!Playing) return; if (!hunted) { if (round >= 0) game.Again(); if (board != null && board.gameObject.activeSelf) board.gameObject.SetActive(false); return; } bool any = did > 0; StopHand(); if (any) Tell(Lost(true), true); }

        // ------------------------------------------------------------ the bar

        static Image Block(Transform on, string name, Color ink, Vector2 at, Vector2 size)
        {
            var g = new GameObject(name, typeof(RectTransform), typeof(Image)); g.transform.SetParent(on, false); var i = g.GetComponent<Image>(); i.color = ink; i.raycastTarget = false; var r = i.rectTransform; r.anchorMin = r.anchorMax = new Vector2(0f, 0.5f); r.pivot = new Vector2(0.5f, 0.5f); r.anchoredPosition = at; r.sizeDelta = size; return i;
        }
        Text Words(Transform on, int size, Color ink, FontStyle style, float down)
        {
            var t = hud.Written(on, size, ink, style, TextAnchor.UpperCenter); Destroy(t.GetComponent<Outline>()); t.horizontalOverflow = HorizontalWrapMode.Wrap; var r = t.rectTransform; r.anchorMin = r.anchorMax = r.pivot = new Vector2(0.5f, 1f); r.anchoredPosition = new Vector2(0f, -down); r.sizeDelta = new Vector2(680f, 60f); return t;
        }

        void Build()
        {
            var g = new GameObject("By hand", typeof(RectTransform), typeof(Image)); g.transform.SetParent(hud.Root, false); g.transform.SetAsFirstSibling(); Paper.AsWash(g.GetComponent<Image>()); board = (RectTransform)g.transform; board.anchorMin = board.anchorMax = board.pivot = new Vector2(0.5f, 0f); board.anchoredPosition = new Vector2(0f, 150f); board.sizeDelta = new Vector2(760f, 220f);
            heading = Words(board, 24, Paper.Gold, FontStyle.Bold, 22f); how = Words(board, 20, Paper.Pale, FontStyle.Normal, 140f);
            var trough = Block(board, "Bar", new Color(0.30f, 0.28f, 0.25f, 1f), new Vector2(380f, 14f), new Vector2(Long, 22f)); var t = trough.transform;
            breath = Block(t, "Breath", Paper.Dim, Vector2.zero, new Vector2(0f, 22f)).rectTransform; breath.pivot = new Vector2(0f, 0.5f);
            band = Block(t, "Band", new Color(Paper.Gold.r, Paper.Gold.g, Paper.Gold.b, 0.55f), Vector2.zero, new Vector2(60f, 22f)).rectTransform;
            foreach (float side in new[] { 0f, 1f }) { var post = Block(band, "Post", Paper.Pale, Vector2.zero, new Vector2(4f, 44f)).rectTransform; post.anchorMin = post.anchorMax = new Vector2(side, 0.5f); }
            pointed = Block(t, "Point", Paper.Pale, Vector2.zero, new Vector2(6f, 34f)); point = pointed.rectTransform; left = Block(t, "Left", Paper.Dim, new Vector2(0f, -30f), new Vector2(Long, 4f)).rectTransform; left.pivot = new Vector2(0f, 0.5f);
        }

        /// <summary>The bar as it is in this moment. Words are only written when they change.</summary>
        void Shown()
        {
            if (hud == null || hud.Root == null || game == null) return; if (board == null) Build(); if (!board.gameObject.activeSelf) { board.gameObject.SetActive(true); how.text = ""; }
            if (headed.Length == 0 || heading.text.Length == 0 || saidRound != did || saidOf != id) { saidRound = did; saidOf = id; heading.text = headed = "Round " + Mathf.Min(did + 1, of) + " of " + of; }
            if (how.text.Length == 0 || pads != Controls.UsingGamepad)
            {
                pads = Controls.UsingGamepad; var c = rig.controls; string key = c.Label(c.Interact), stop = c.Label(c.Dodge);
                how.text = (hand == "aim" ? "Press " + key + " when the point is between the two posts." : hand == "breath" ? "Hold " + key + " down, and let go between the two posts." : hand == "steady" ? "Keep the point between the two posts: left and right, " + (pads ? "with the left stick." : "with the keys you walk with.") : "Press " + key + " on each beat, when the point is between the two posts.") + "\n" + stop + ": that is enough for today.";
            }
            float wide = (game.Until - game.From) * Long; band.anchoredPosition = new Vector2((game.From + game.Until) * 0.5f * Long, 0f); band.sizeDelta = new Vector2(wide, 22f); bool into = game.Inside && !game.Waits;
            point.anchoredPosition = new Vector2(Mathf.Clamp01(game.At) * Long, 0f); point.sizeDelta = into ? new Vector2(12f, 58f) : new Vector2(6f, 34f); pointed.color = game.Waits ? Paper.Dim : Paper.Pale;
            breath.sizeDelta = new Vector2(game.kind == HandKind.Breath ? Mathf.Clamp01(game.At) * Long : 0f, 22f); left.sizeDelta = new Vector2(game.kind == HandKind.Breath ? 0f : game.Left * Long, 4f);
        }
        int saidRound = -1; string saidOf = "";
    }
}
