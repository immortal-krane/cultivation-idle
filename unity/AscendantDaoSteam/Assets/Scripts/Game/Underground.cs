// The way into a cave or a mine, and the cavern it leads to (docs/STEAM-BUILDING-KITS.md, "Underground"). The ground has
// no holes, so a cavern lies far below its mouth: walk into the dark at the back and you are there behind a short fade,
// walk out into the daylight and you are outside again. The cavern comes in as you near the mouth and goes when you are
// well away, as a building's room does (Doorway.cs).
//
// A save made down there is made at the mouth: the rock may not be in yet when the game opens.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Underground : MonoBehaviour
    {
        /// <summary>Every mouth of the tiles that are in.</summary>
        public static readonly List<Underground> All = new List<Underground>();
        /// <summary>The one the cultivator is down in, or null.</summary>
        public static Underground Now { get; private set; }

        public string title;
        /// <summary>The cavern's prefab, under a Resources folder.</summary>
        public string room;
        /// <summary>What takes you in, in the mouth's own frame.</summary>
        public Bounds entry;
        /// <summary>Where you come out, in the mouth's own frame: facing +z.</summary>
        public Vector3 outside;
        /// <summary>The cavern's place, in the mouth's own frame: straight below.</summary>
        public Vector3 below;
        public int seed;

        const float Reach = 45f, Fade = 0.35f, Sight = 90f;
        ResourceRequest coming;
        RoomPlan plan;
        Household people;
        RoomPlan.Place arrive, leave;
        float next, sight;
        bool moving;
        static Rig rig;
        Crowd crowd; // of its own land: two can be there at once at a border

        public bool Loaded { get { return plan != null; } }
        public RoomPlan Plan { get { return plan; } }
        /// <summary>The cavern's own frame.</summary>
        public Transform Frame { get { return plan != null ? plan.transform : transform; } }
        /// <summary>Where a save made down there stands: before the mouth.</summary>
        public Vector3 Mouth { get { return transform.TransformPoint(outside); } }
        public float MouthFacing { get { return transform.eulerAngles.y; } }

        void OnEnable() { All.Add(this); }

        void OnDisable()
        {
            All.Remove(this); if (people != null) people.Gone();
            if (Now == this) { Now = null; Light(false); }
        }

        void Update()
        {
            if (rig == null) { rig = FindAnyObjectByType<Rig>(); if (rig == null) return; }
            if (crowd == null) { var l = Land.At(transform.position); if (l != null) crowd = l.crowd; }
            if (coming != null && coming.isDone) Arrive();
            if (plan != null && Now == this) { if (people != null) people.Tick(true, true); Lamps(); }
            if (moving || Time.time < next) return;
            next = Time.time + 0.1f;
            var you = rig.walker.transform.position;
            if (Now == this)
            {
                // Carried off by something else (a check, a later way to travel): no longer down here.
                if (you.y > plan.transform.position.y + 40f) { Now = null; Light(false); return; }
                if (InFrame(plan.transform, you).z > leave.at.z) StartCoroutine(Go(false));
                return;
            }
            float far = Vector3.Distance(you, transform.position);
            if (plan == null && coming == null && far < Reach) coming = Resources.LoadAsync<GameObject>(room);
            else if (plan != null && far > Reach + 20f) { if (people != null) people.Gone(); people = null; Destroy(plan.gameObject); plan = null; }
            if (plan != null && Now == null && !rig.Holding && rig.walker.riding == null && !rig.walker.Flying && entry.Contains(InFrame(transform, you)) && !Hunts.Pinned()) StartCoroutine(Go(true));
        }

        static Vector3 InFrame(Transform t, Vector3 at) { return t.InverseTransformPoint(at + Vector3.up * 0.5f); }

        void Arrive()
        {
            var prefab = coming.asset as GameObject; coming = null;
            if (prefab == null) { Debug.LogError("[Underground] no cavern " + room); enabled = false; return; }
            var go = Instantiate(prefab, transform, false); go.name = "Cavern"; go.transform.localPosition = below;
            plan = go.GetComponent<RoomPlan>(); plan.Solidify(); plan.Show(false, false);
            foreach (var p in plan.places) { if (p.act == "arrive") arrive = p; else if (p.act == "leave") leave = p; }
            bool court = room.EndsWith("cavernCourt"); // the buried court has a guardian and a copyist, not miners
            if (crowd != null && System.Array.Exists(plan.places, p => court ? !string.IsNullOrEmpty(p.look) : p.look == "miner")) people = new Household(new Household.House { frame = go.transform, use = court ? "court" : "cavern", seed = seed, from = 6f, until = 20f }, plan, crowd);
        }

        /// <summary>Into the dark, or out of it.</summary>
        IEnumerator Go(bool down)
        {
            moving = true; Hunts.LetGo(); var w = rig.walker; bool held = w.frozen; w.frozen = true;
            yield return Curtain.Draw(1f, Fade);
            if (plan != null)
            {
                Now = down ? this : null;
                plan.Show(down, down); Light(down);
                if (down) { var f = plan.transform.TransformDirection(arrive.facing); Put(plan.transform.TransformPoint(arrive.at), Quaternion.LookRotation(f).eulerAngles.y); }
                else { Put(Mouth, MouthFacing); if (people != null) people.Tick(false, false); }
            }
            yield return null; yield return null; // the camera has come round behind them
            w.frozen = held;
            yield return Curtain.Draw(0f, Fade);
            moving = false;
        }

        void Put(Vector3 at, float facing)
        {
            RaycastHit h; if (Physics.Raycast(at + Vector3.up * 1.2f, Vector3.down, out h, 3f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) at = h.point;
            rig.walker.Teleport(at + Vector3.up * 0.06f, facing); if (rig.follow != null) rig.follow.yaw = facing;
        }

        /// <summary>No sun and no far view down there.</summary>
        void Light(bool down)
        {
            var sky = DayClock.Now != null ? DayClock.Now.light : null; if (sky != null) sky.deep = down ? 1f : 0f;
            var eye = Camera.main; if (eye == null) return;
            if (down) { sight = eye.farClipPlane; eye.farClipPlane = Sight; } else if (sight > 0f) { eye.farClipPlane = sight; sight = 0f; }
        }

        /// <summary>Only the lamps one can see by are lit.</summary>
        void Lamps()
        {
            plan.Shine(DayClock.Now != null ? DayClock.Evening(DayClock.Now.hour) : 0f, true);
            var eye = rig.walker.transform.position; foreach (var l in plan.lamps) l.enabled = (l.transform.position - eye).sqrMagnitude < 34f * 34f;
        }
    }
}
