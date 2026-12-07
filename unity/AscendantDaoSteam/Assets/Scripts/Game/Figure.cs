// A model's own animation clips, played without an Animator Controller asset (Playables).
//
// glTFast imports each clip of the .glb by its name in the file (Idle, Walking, Running, SwordDraw,
// SwordSheathe, ...). The same names the web walk plays (src/world3d/playerModel.ts), so the two
// editions name the same motions. Clips are in place (no root motion): the controller moves the body.
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Animations;
using UnityEngine.Playables;

namespace AscendantDao.Game
{
    [DisallowMultipleComponent]
    public sealed class Figure : MonoBehaviour
    {
        public AnimationClip[] clips;
        PlayableGraph graph;
        AnimationMixerPlayable mixer;
        readonly Dictionary<string, int> index = new Dictionary<string, int>();
        float[] weight;
        int target = -1;
        float fade = 0.2f;
        /// <summary>A one-shot (draw, sheathe, a strike) plays to its end, then the loop it interrupted returns.</summary>
        int once = -1;
        int resume = -1;
        double onceEnds;

        public bool Has(string name) { return index.ContainsKey(name); }

        void Awake()
        {
            var animator = GetComponentInChildren<Animator>();
            if (animator == null) animator = gameObject.AddComponent<Animator>();
            animator.applyRootMotion = false;
            graph = PlayableGraph.Create(name + " figure");
            graph.SetTimeUpdateMode(DirectorUpdateMode.GameTime);
            var output = AnimationPlayableOutput.Create(graph, "figure", animator);
            int n = clips == null ? 0 : clips.Length;
            mixer = AnimationMixerPlayable.Create(graph, n);
            weight = new float[n];
            for (int i = 0; i < n; i++)
            {
                if (clips[i] == null) continue;
                index[clips[i].name] = i;
                var p = AnimationClipPlayable.Create(graph, clips[i]);
                p.SetApplyFootIK(false);
                graph.Connect(p, 0, mixer, i);
            }
            output.SetSourcePlayable(mixer);
            graph.Play();
        }

        /// <summary>Nobody has asked for a motion yet: rest rather than stand in the bind pose (arms out).
        /// The cultivator's model calls it Idle; the townsfolk's call it Stand.</summary>
        void Start()
        {
            if (target >= 0) return;
            if (Has("Idle")) Loop("Idle", 0);
            else if (Has("Stand")) Loop("Stand", 0);
        }

        void OnDestroy() { if (graph.IsValid()) graph.Destroy(); }

        /// <summary>Loop a clip, blending from what was playing.</summary>
        public void Loop(string name, float blend = 0.2f, float speed = 1f)
        {
            int i;
            if (!index.TryGetValue(name, out i)) return;
            if (once >= 0) { resume = i; return; }
            if (i == target) { mixer.GetInput(i).SetSpeed(speed); return; }
            target = i;
            fade = blend;
            mixer.GetInput(i).SetSpeed(speed);
        }

        /// <summary>Play a clip once, then return to the loop. False when the model has no such clip.</summary>
        public bool Once(string name, float blend = 0.12f)
        {
            int i;
            if (!index.TryGetValue(name, out i)) return false;
            if (once < 0) resume = target;
            once = i;
            target = i;
            fade = blend;
            var p = mixer.GetInput(i);
            p.SetTime(0);
            p.SetSpeed(1);
            onceEnds = Time.timeAsDouble + clips[i].length;
            return true;
        }

        public bool Busy { get { return once >= 0; } }

        void Update()
        {
            if (once >= 0 && Time.timeAsDouble >= onceEnds - fade)
            {
                once = -1;
                target = resume;
            }
            float step = fade <= 0 ? 1 : Time.deltaTime / fade;
            float total = 0;
            for (int i = 0; i < weight.Length; i++)
            {
                weight[i] = Mathf.MoveTowards(weight[i], i == target ? 1 : 0, step);
                total += weight[i];
            }
            for (int i = 0; i < weight.Length; i++) mixer.SetInputWeight(i, total > 0 ? weight[i] / total : 0);
        }

        /// <summary>A node of the model by its name in the .glb (a socket: SwordHand, SwordHip).</summary>
        public static Transform Find(Transform root, string name)
        {
            if (root.name == name) return root;
            for (int i = 0; i < root.childCount; i++)
            {
                var hit = Find(root.GetChild(i), name);
                if (hit != null) return hit;
            }
            return null;
        }
    }
}
