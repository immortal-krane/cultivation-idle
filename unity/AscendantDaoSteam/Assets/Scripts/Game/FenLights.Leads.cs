// One of the lights of the Ghostlight Fens that leads (F219). Whoever walks there in the dark for a few moments may find one a dozen metres before them that does not draw off to the side: it
// keeps ahead at their own pace, over the dry ground where there is any, and it goes towards the nearest place of the Fens that lies farther on. Near it the light goes out. Whoever does
// not follow is waited for a while, and then it is gone. It says nothing, and what lies there is what lay there before. Nothing is gained by it and nothing saved. -noleadlight leaves it out.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class FenLights
    {
        const float Ahead = 12f, Lost = 42f, Arrives = 22f, Nearby = 90f, FarOff = 450f, Walks = 5f, Again = 75f;
        static readonly bool noLead = Route.Flag("-noleadlight"); static readonly float[] Bends = { 0f, 18f, -18f, 36f, -36f, 54f, -54f, 72f, -72f };
        One led; Vector3 goal; float goalWide, walked, rest, stepAt; Vector3 aim; Light lamp; bool leads;

        /// <summary>For the check: whether one leads now, where it is and where to, how many have led somebody all the way; and to have one at once.</summary>
        public bool Leading { get { return leads && led.lit > 0.05f; } }
        public Vector3 LedAt { get { return led.at; } }
        public Vector3 Goal { get { return goal; } }
        public int Arrived { get; private set; }
        internal void SoonLead() { rest = 0f; walked = Walks; }

        void Leads(Vector3 you, bool on, float dark, float dt)
        {
            if (noLead) return; rest -= dt; walked = on && pace > 0.8f && pace < 8f ? walked + dt : Mathf.Max(0f, walked - 0.5f * dt);
            if (!leads && led.lit <= 0f)
            {
                if (!on || rest > 0f || walked < Walks) return; rest = 10f; if (!School.Farther(you, Nearby, FarOff, out goal, out goalWide)) return; if (!Next(you, Ahead + 4f, out aim)) return; leads = true; stepAt = 0f; led.at = aim; led.level = aim.y; if (led.t == null) MakeLed();
            }
            float off = Flat(led.at, you), left = Flat(led.at, goal);
            if (leads && (!on || off > Lost || left < goalWide + Arrives)) { if (on && off <= Lost) Arrived++; leads = false; rest = Again; walked = 0f; }
            if (leads && Time.time >= stepAt) { stepAt = Time.time + 0.4f; Vector3 p; if (Flat(you, goal) < Flat(led.at, goal) + Ahead && Next(you, Mathf.Min(Ahead, Flat(you, goal)), out p)) aim = p; }
            if (leads) { float step = Mathf.Clamp(Flat(led.at, aim), 0f, 1.5f) / 1.5f * Mathf.Max(3f, pace * 1.25f) * dt; var to = Vector3.MoveTowards(new Vector3(led.at.x, 0f, led.at.z), new Vector3(aim.x, 0f, aim.z), step); led.level = Mathf.MoveTowards(led.level, aim.y, 1.2f * dt); led.at = new Vector3(to.x, led.level, to.z); }
            led.lit = Mathf.MoveTowards(led.lit, leads ? Mathf.Max(0.6f, dark) : 0f, dt * (leads ? 0.5f : 0.7f)); bool show = led.lit > 0.01f; if (led.t.gameObject.activeSelf != show) led.t.gameObject.SetActive(show); lamp.enabled = show; if (!show) return;
            float now = Time.time; led.t.position = new Vector3(led.at.x + 0.25f * Mathf.Sin(now * 0.7f), led.level + 1.45f + 0.18f * Mathf.Sin(now * 1.1f), led.at.z + 0.25f * Mathf.Cos(now * 0.6f)); led.t.localScale = Vector3.one * (0.7f + 0.3f * led.lit);
            block.SetColor(HandMesh.Glow, new Color(0.95f, 0.92f, 0.72f) * (4.6f * led.lit * (0.88f + 0.12f * Mathf.Sin(now * 3.1f)))); led.r.SetPropertyBlock(block); lamp.transform.position = led.t.position; lamp.intensity = 3.2f * led.lit; // a shade warmer than the others
        }

        void MakeLed()
        {
            var go = Instantiate(all[0].t.gameObject, root); go.name = "light that leads"; led.t = go.transform; led.r = go.GetComponent<MeshRenderer>(); lamp = Instantiate(glow, root); lamp.name = "glow that leads"; lamp.color = new Color(1f, 0.95f, 0.78f); lamp.enabled = false; go.SetActive(false);
        }

        /// <summary>A spot so far from them towards the place, or as far to one side of that as it needs to be over dry ground. Only where there is none it goes over the water.</summary>
        bool Next(Vector3 you, float far, out Vector3 at)
        {
            var way = goal - you; way.y = 0f; at = you; if (way.sqrMagnitude < 1f) return false; way.Normalize(); bool hot;
            foreach (float bend in Bends) { Vector3 on; var p = you + Quaternion.Euler(0f, bend, 0f) * way * far; if (!Beings.Ground(p, 6f, 9f, false, out on) || Waters.Over(on, out hot) > on.y + 0.15f) continue; at = on; return true; }
            float level; var wet = you + way * far; if (!Wet(wet, out level)) return false; at = new Vector3(wet.x, level, wet.z); return true;
        }
    }
}
