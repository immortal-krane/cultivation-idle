// One monster's body: how large it is, how it moves over the ground and what it does in a fight. With bones it plays the
// website's own clips (Figure.cs); without, its shader bends it (Shaders/Beast.shader) and this leans, rears, lunges and topples
// it, as the website's walk does (src/world3d/beastMotion.ts). Made by Editor/Monsters.cs; Herd.cs says where it goes.
//
// The bigger the beast the slower its stride and its turning, so weight is seen rather than told. Nothing here runs for a
// beast the camera cannot see.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Beast : MonoBehaviour
    {
        public enum Plan { Legs, Slither, Wings, Hem, Bones }
        /// <summary>How it lives when it is let alone. Keeps: a person or a watcher, standing its ground.</summary>
        public enum Way { Grazes, Prowls, Swims, Keeps }

        public Figure figure;
        public Transform body;
        public Plan plan;
        public Way way;
        /// <summary>Metres: how high it stands, how far from its middle line its side is, and how long it is.</summary>
        public float tall = 1f, half = 0.4f, deep = 1f;
        /// <summary>How high over the ground it floats or flies.</summary>
        public float hover;

        static readonly int Go = Shader.PropertyToID("_Go"), Glow = Shader.PropertyToID("_Glow");
        Renderer skin;
        Material own;
        Animator bones;
        float turn, going, faded, seed, speed;
        float alert = -1f, wind = -1f, lunge = -1f, hit = -1f, dying = -1f, windFor = 0.55f, graze, grazing, low, lower;

        /// <summary>1 for a beast as big as a person, more for a heavier one: how much slower it goes about things.</summary>
        public float Weight { get { return Mathf.Sqrt(Mathf.Clamp(Mathf.Max(tall, deep * 0.6f) / 1.6f, 0.6f, 5f)); } }
        public bool Seen { get { return skin != null && skin.isVisible; } }
        public bool Gone { get { return faded >= 1f; } }
        /// <summary>How it shows what it is about to do (BeastManner.cs): by its prefab's name, which it has only once it stands in the world.</summary>
        public Manner Kind { get; private set; }
        Vector3 shoved; float hard, flash; Color ownLight; bool lit;
        BeastManner.Pose back; float left; // how it stood drawn back, and how much of that is left once it lets go
        void LetGo() { if (wind >= 0f) left = 1f; wind = -1f; }

        /// <summary>A light of its own, for what shines in the dark (School.Moths.cs). One with bones has none.</summary>
        internal void Shine(Color own_) { ownLight = own_; if (own != null) own.SetColor(Glow, own_); }
        internal float Shines { get { return ownLight.maxColorComponent; } }

        void Start() { Kind = BeastManner.Of(name); if (own != null) ownLight = own.GetColor(Glow); }

        /// <summary>Struck, along `way` over the ground, `much` 0 to 1: it gives that way and comes back. Its feet, and where Herd.cs has it, stay.</summary>
        public void Shove(Vector3 way, float much) { way.y = 0f; shoved = transform.InverseTransformDirection(way.normalized); hard = much; hit = 0f; flash = 1f; }

        /// <summary>How far it gives now, in its own frame, metres.</summary>
        Vector3 Gives(float w) { return hit >= 0f && hard > 0f ? shoved * (Mathf.Sin(hit / 0.4f * Mathf.PI) * Mathf.Lerp(0.07f, 0.2f, hard) / w) : Vector3.zero; }

        public bool Dying { get { return dying >= 0f; } }

        void Awake()
        {
            skin = GetComponentInChildren<Renderer>(); seed = Random.value * 10f; turn = seed;
            if (figure == null && skin != null) own = skin.material; else { bones = GetComponentInChildren<Animator>(); if (bones != null) bones.cullingMode = AnimatorCullingMode.CullCompletely; }
        }

        void OnDestroy() { if (own != null) Destroy(own); }

        /// <summary>How fast it goes, in metres a second, and whether its head is down to the grass.</summary>
        public void Travel(float metres, bool feeds) { speed = metres; grazing = feeds ? 1f : 0f; }

        /// <summary>How far it lets itself down: 1 lies on the ground asleep, less is crouched to creep up on something, 0 stands. It gets up in less time than it takes to turn on somebody.</summary>
        public void Low(float much) { lower = much; }

        /// <summary>It has seen you: it stands up to it, and people and great beasts roar.</summary>
        public void Alert() { alert = 0f; if (figure != null) figure.Once("Roar", 0.2f, 1.4f); }

        /// <summary>It draws back to strike, and strikes when `after` is over: the moment to step away is seen coming.</summary>
        public void Wind(float after, bool great)
        {
            wind = 0f; windFor = after; lunge = -1f;
            if (figure == null) return;
            // Its blow crosses at about half of the clip.
            var clip = great && figure.Has("Heavy") ? "Heavy" : figure.Has("Attack") ? "Attack" : "Cast"; float half_ = clip == "Heavy" ? 0.55f : clip == "Cast" ? 0.6f : 0.4f;
            figure.Once(clip, 0.1f, half_ / after);
        }
        public void Strike() { LetGo(); lunge = 0f; }
        public void Still() { LetGo(); }

        public void Flinch() { hit = 0f; if (figure != null && wind < 0f) figure.Once("Flinch", 0.08f); }

        public void Die()
        {
            if (dying >= 0f) return;
            LetGo(); dying = 0f; lunge = alert = -1f; speed = 0f;
            foreach (var c in GetComponentsInChildren<Collider>()) c.enabled = false;
            if (figure != null && figure.Once("Die", 0.15f, 1.3f)) figure.Hold();
        }

        void LateUpdate()
        {
            float dt = Time.deltaTime;
            if (alert >= 0f && (alert += dt) > 0.9f) alert = -1f;
            if (wind >= 0f) wind += dt; else if (left > 0f) left = Mathf.MoveTowards(left, 0f, dt / (0.1f * Mathf.Max(1.5f, Weight))); // not in one frame: 0.15 seconds, a great one a little longer
            if (lunge >= 0f && (lunge += dt) > 0.35f) lunge = -1f;
            if (hit >= 0f && (hit += dt) > 0.4f) { hit = -1f; hard = 0f; }
            if (dying >= 0f) { dying += dt; if (dying > 5f) faded = Mathf.Clamp01(faded + dt / 1.6f); }
            going = Mathf.MoveTowards(going, Mathf.Clamp01(speed / 4f), dt * 2.5f); graze = Mathf.MoveTowards(graze, grazing, dt * 1.2f); low = Mathf.MoveTowards(low, lower, dt * (lower < low ? 2.5f : 0.7f));
            float w = Weight; turn += dt * Rate(going) / w;
            if (figure != null) { Bones(w); body.localPosition = Gives(w); if (faded > 0f) body.localPosition = Vector3.down * (faded * tall * 0.35f); return; }
            if (own == null || !Seen) return;
            own.SetVector(Go, new Vector4(turn, going, faded, (int)plan));
            // The wound is a breath lighter for a tenth of a second.
            if (flash > 0f || lit) { flash = Mathf.MoveTowards(flash, 0f, dt / 0.12f); lit = flash > 0f; own.SetColor(Glow, ownLight + new Color(0.45f, 0.42f, 0.36f, 0f) * (flash * Mathf.Lerp(0.4f, 1f, hard))); }
            Lean(w);
        }

        /// <summary>The stride's turning, as the website's shader has it for each kind.</summary>
        float Rate(float g) { switch (plan) { case Plan.Slither: return 2f + 5f * g; case Plan.Wings: return 4f + 6f * g; case Plan.Hem: return 2.2f + 2.5f * g; default: return 5f + 6f * g; } }

        void Bones(float w)
        {
            if (dying >= 0f)
            {
                // One with no clip for it goes down as the boneless do.
                if (!figure.Has("Die")) { float t = Mathf.Clamp01(dying / 1.2f); body.localRotation = Quaternion.Euler(0, 0, 84f * t * t); }
                return;
            }
            // Clips are made for a body of a person's size: a larger one covers more ground with each step, and takes it slower.
            float scale = Mathf.Max(0.6f, tall / 1.8f); string want = speed > 2.6f * Mathf.Sqrt(scale) && figure.Has("Run") ? "Run" : speed > 0.1f ? "Walk" : "Stand";
            figure.Loop(want, 0.22f, want == "Stand" ? 1f / w : Mathf.Clamp(speed / (want == "Run" ? 3.9f : 1.4f) / scale, 0.45f, 1.5f));
        }

        void Lean(float w)
        {
            float pitch = 0f, roll = 0f, up = hover, fore = 0f, high = 1f, tip = 0f, side = 0f, reach = Mathf.Min(deep, 2.5f);
            float step = Mathf.Sin(turn), rest = Mathf.Sin(seed + Time.time * 1.6f / w);
            if (plan == Plan.Legs) { up += Mathf.Abs(step) * 0.035f * tall * going; pitch += step * 2.2f * going; roll += Mathf.Cos(turn) * 1.4f * going; }
            else if (plan == Plan.Wings) up += (hover > 0f ? rest * 0.12f : 0f) + step * 0.05f * going;
            else if (plan == Plan.Hem) up += rest * 0.14f;
            high += rest * 0.012f * (1f - going);
            // Nose to the grass: the whole body tips a little, which is as near as a beast without a neck bone comes.
            pitch += graze * (8f + 3f * Mathf.Sin(seed * 3f + Time.time * 2.1f / w));
            // Let down between its legs, which fold under it: they go into the ground, where nobody sees that they do not bend. A long body only flattens.
            if (low > 0f) { float a = Mathf.SmoothStep(0f, 1f, low); if (plan == Plan.Legs) { up -= 0.26f * tall * a; roll += 5f * a * a; } else high *= 1f - 0.12f * a; high += rest * 0.012f * a; }
            if (alert >= 0f) { float a = Mathf.Sin(Mathf.Clamp01(alert / 0.9f) * Mathf.PI); tip -= 13f * a; up += 0.05f * tall * a; }
            if (wind >= 0f) { back = BeastManner.Wind(Kind, Mathf.SmoothStep(0f, 1f, wind / windFor), tall, reach); tip += back.pitch; fore += back.fore; up += back.up; high *= back.high; }
            else if (left > 0f) { float a = Mathf.SmoothStep(0f, 1f, left); tip += back.pitch * a; fore += back.fore * a; up += back.up * a; high *= Mathf.Lerp(1f, back.high, a); }
            if (lunge >= 0f) { var p = BeastManner.Lunge(Kind, Mathf.Sin(Mathf.Clamp01(lunge / 0.35f) * Mathf.PI), tall, reach); tip += p.pitch; fore += p.fore; up += p.up; high *= p.high; }
            if (hit >= 0f) 
            {
                float a = Mathf.Sin(hit / 0.4f * Mathf.PI);
                if (hard <= 0f) { tip -= 5f * a; fore -= 0.1f * a; roll += 4f * a; } // a blow that missed: it only starts
                else { var g = Gives(w); fore += g.z; side = g.x; tip += shoved.z * Mathf.Lerp(4f, 8f, hard) * a; roll -= shoved.x * Mathf.Lerp(4f, 9f, hard) * a; }
            }
            if (tip != 0f) { float lift; tip = BeastManner.Tip(Kind, tip, tall, deep, out lift); pitch += tip; if (plan != Plan.Hem) up += lift; }
            if (dying >= 0f)
            {
                float t = Mathf.Clamp01(dying / (0.9f * w)); t *= t; up *= 1f - t;
                // What has no weight goes out rather than falls.
                if (plan == Plan.Hem) high *= 1f - 0.75f * t; else if (plan == Plan.Slither) { roll += 60f * t; up += half * 0.4f * t; } else { roll += 86f * t; up += half * 0.8f * t; }
            }
            body.localPosition = new Vector3(side, up, fore); body.localRotation = Quaternion.Euler(pitch, 0, roll); body.localScale = new Vector3(1, high, 1);
        }
    }
}
