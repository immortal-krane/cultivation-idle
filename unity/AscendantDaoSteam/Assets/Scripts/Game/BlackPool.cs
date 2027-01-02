// The black pool of Blackwind Marsh: off the firm place in the Black Water where people kneel, one round of water is black to its bed and
// still as glass, and everything stands in it upside down: the reeds, the sky, and the one who looks.
//
// The mirror is that of the Pool Without a Reflection (StillPool.cs). Its place is looked for when one comes near, in open water
// that is deep all over, the side of the kneelers first; where there is none, there is no pool. The second eye opens from
// 22 m off its edge, and sees 350 m. -greypool plays without it. Nothing is asked, given or saved, and it has no sound.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class BlackPool : StillPool
    {
        const float Half = 11f, Deep = 0.45f, Far = 115f;
        static readonly int DarkId = Shader.PropertyToID("_Dark"), WideId = Shader.PropertyToID("_Wide");
        static bool grey;

        protected override float Wide { get { return Half; } }
        protected override float Seen { get { return 22f; } }
        protected override float Whole { get { return 13f; } }
        protected override float Farthest { get { return 350f; } }
        protected override bool Yours_ { get { return true; } }
        public override float Reach { get { return Far + 60f; } }

        protected override void Find()
        {
            grey |= Route.Flag("-greypool"); if (grey) throw new Wonders.NotYet();
            for (float out_ = 44f; out_ <= 68f; out_ += 6f)
                for (int k = 0; k < 24; k++)
                {
                    float turn = (k + 1) / 2 * (k % 2 == 0 ? 15f : -15f) * Mathf.Deg2Rad; // from the kneelers' side (the south, which is +z) out to both hands
                    var p = at + new Vector3(Mathf.Sin(turn), 0f, Mathf.Cos(turn)) * out_; float level; if (!Open_(p, out level)) continue;
                    mid = p; Level = level + Over; return;
                }
            throw new Wonders.NotYet(); // its water or its ground has not come in
        }

        /// <summary>One level, and deep enough, at the middle and all round.</summary>
        static bool Open_(Vector3 p, out float level)
        {
            level = 0f;
            for (int i = 0; i < 13; i++)
            {
                float a = i * Mathf.PI / 3f, r = i == 0 ? 0f : i < 7 ? Half * 0.5f : Half * 0.92f; var q = p + new Vector3(Mathf.Sin(a), 0f, Mathf.Cos(a)) * r;
                bool hot; float y = Waters.Over(q, out hot); if (hot || y < -100f) return false; if (i == 0) level = y; else if (Mathf.Abs(y - level) > 0.03f) return false;
                RaycastHit hit; q.y = y + 12f; if (!Physics.Raycast(q, Vector3.down, out hit, 40f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) || hit.point.y > y - Deep) return false; // a walk or a post over it, or a shoal
            }
            return true;
        }

        public override void Begin()
        {
            base.Begin(); if (Paint == null) return;
            Paint.renderQueue = 3001; Paint.SetFloat(WideId, Half); // after the marsh's water, which would be drawn over it
        }

        public override void Tick(float dt, float near, float hour)
        {
            var main = Camera.main; if (main != null) near = Mathf.Max(0f, Vector3.Distance(main.transform.position, new Vector3(mid.x, Level, mid.z)) - Half); base.Tick(dt, near, hour);
        }

        protected override void Face(MeshRenderer face, bool open, float near)
        {
            float dark = Underground.Now != null ? 0f : Mathf.InverseLerp(Far, Far - 30f, near); bool on = dark > 0f; if (!on) { if (face.enabled) face.enabled = false; return; }
            Paint.SetFloat(DarkId, dark); if (!open) Paint.SetFloat("_Show", 0f); if (!face.enabled) face.enabled = true;
        }
    }
}
