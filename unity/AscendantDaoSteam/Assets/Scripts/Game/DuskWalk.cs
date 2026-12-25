// Below the Watcher's tree at dusk (the Southern Wilds): to whoever waits up on the platform, tuskers come by in file through the wood under
// it, and go on. From one who comes down they make off. They are no prey: no hunting ground has them, nothing is paid and nothing is saved.
//
// It starts itself; away from the tree it looks once a second. -noduskwalk leaves them out.
using System;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class DuskWalk : MonoBehaviour
    {
        const string Wood = "southernWilds", Tree = "hpWatchersPlatform", Body = "Monsters/ancientTusker"; const int File = 3, Marks = 29; const float Half = 70f, Apart = 9f;

        readonly Beast[] all = new Beast[File]; readonly Vector3[] road = new Vector3[Marks]; ResourceRequest coming; float next, along, pace; int tries; bool walks, runs;

        public static DuskWalk Here { get; private set; }
        /// <summary>For the checks: how many are on their way, whether they make off, how often they have come by, where the first is, and a way to have none.</summary>
        public int Walking { get { int n = 0; if (walks) foreach (var b in all) if (b != null && b.gameObject.activeSelf) n++; return n; } }
        public bool Runs { get { return runs; } }
        public int Came { get; private set; }
        public Vector3 At { get { return all[0] != null ? all[0].transform.position : Vector3.zero; } }
        [NonSerialized] public bool none;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot()
        {
            if (Application.isBatchMode || Here != null) return;
            var go = new GameObject("Dusk walk"); DontDestroyOnLoad(go); Here = go.AddComponent<DuskWalk>(); Here.none = Route.Flag("-noduskwalk");
        }

        void OnDestroy() { Go(); if (Here == this) Here = null; }

        static float Flat(Vector3 a, Vector3 b) { a.y = b.y = 0f; return Vector3.Distance(a, b); }
        static Vector3 You() { var cam = Camera.main; if (cam == null) return Vector3.one * 1e6f; var f = cam.GetComponent<FollowCamera>(); return f != null && f.target != null ? f.target.position : cam.transform.position; }

        void Update()
        {
            if (walks) { Walk(); return; }
            if (Time.time < next) return; next = Time.time + 1f;
            if (none || TileStreamer.HereId != Wood || Underground.Now != null || DayClock.Now == null || !DayClock.Within(DayClock.Now.hour, 17.25f, 20.5f)) { tries = 0; return; }
            var sites = Sites.Here; var s = sites != null ? sites.Find(Tree) : null; if (s == null) return; var you = You();
            if (Flat(you, s.at) > 14f || you.y < s.at.y + 6f || Hunts.Here != null && Hunts.Here.Threatened) return; // up on the boards, and at peace
            if (coming == null) { coming = Resources.LoadAsync<GameObject>(Body); return; } if (!coming.isDone) return; next = Time.time + 0.3f;
            var made = coming.asset as GameObject; var beast = made != null ? made.GetComponent<Beast>() : null; if (beast == null) { none = true; Debug.LogWarning("[DuskWalk] no body for " + Body); return; }
            if (Lay(s.at, beast)) Begin(beast);
        }

        /// <summary>One way past the tree is looked at: open ground all along it, neither steep nor wet, and nothing standing on it.</summary>
        bool Lay(Vector3 tree, Beast b)
        {
            float turn = (tries++ * 47f) % 360f, off = 20f + 3f * (tries % 6); var way = Quaternion.Euler(0f, turn, 0f) * Vector3.forward; var mid = tree + new Vector3(way.z, 0f, -way.x) * off; float y = tree.y; int solid = FollowCamera.Solid & ~(1 << 2);
            // From the near point outwards, so that the height is followed from a place that is known.
            for (int side = 0; side < 2; side++)
            {
                float last = y; for (int k = 0; k <= Marks / 2; k++)
                {
                    int i = Marks / 2 + (side == 0 ? k : -k); var p = mid + way * ((i - Marks / 2) * (Half * 2f / (Marks - 1))); RaycastHit hit;
                    if (!Physics.Raycast(new Vector3(p.x, last + 5f, p.z), Vector3.down, out hit, 14f, solid, QueryTriggerInteraction.Ignore) || !(hit.collider is TerrainCollider) || hit.normal.y < 0.8f) return false;
                    bool hot; if (Waters.Over(hit.point, out hot) - hit.point.y > 0.4f) return false; float r = Mathf.Min(b.half, 1.2f); if (Physics.CheckSphere(hit.point + hit.normal * (r + 0.9f), r, solid, QueryTriggerInteraction.Ignore)) return false;
                    if (k > 0 && Mathf.Abs(hit.point.y - last) > 3f) return false; road[i] = hit.point; last = hit.point.y; if (k == 0) y = last;
                }
            }
            return true;
        }

        void Begin(Beast made)
        {
            for (int i = 0; i < File; i++) { all[i] = Instantiate(made, road[0], Quaternion.LookRotation(Way(0f)), transform); all[i].gameObject.SetActive(false); Breeze.Walks(all[i].transform, made.half + 0.3f); }
            along = 0f; pace = 1.7f * Mathf.Sqrt(Mathf.Max(0.6f, made.tall / 1.8f)); walks = true; runs = false; tries = 0; Came++;
        }

        Vector3 Way(float t) { int i = Mathf.Clamp(Mathf.FloorToInt(t), 0, Marks - 2); var d = road[i + 1] - road[i]; d.y = 0f; return d.normalized; }

        void Walk()
        {
            var you = You(); float dt = Time.deltaTime, gap = Half * 2f / (Marks - 1), whole = Half * 2f; bool any = false;
            if (none || TileStreamer.HereId != Wood || Flat(you, road[Marks / 2]) > 160f) { Go(); next = Time.time + 5f; return; }
            if (!runs) for (int i = 0; i < File; i++) if (all[i].gameObject.activeSelf && Mathf.Abs(you.y - all[i].transform.position.y) < 4f && Flat(you, all[i].transform.position) < 26f) { runs = true; break; }
            float speed = runs ? pace * 3.4f : pace; along += speed * dt;
            for (int i = 0; i < File; i++)
            {
                float a = along - i * Apart; var b = all[i]; bool on = a >= 0f && a < whole; if (b.gameObject.activeSelf != on) b.gameObject.SetActive(on); if (a < whole) any = true; if (!on) continue;
                float t = a / gap; int k = Mathf.Min((int)t, Marks - 2); var p = Vector3.Lerp(road[k], road[k + 1], t - k); RaycastHit hit; // the ground itself, not the line between two marks
                if (Physics.Raycast(p + Vector3.up * 3f, Vector3.down, out hit, 7f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore) && hit.collider is TerrainCollider) p = hit.point;
                b.transform.SetPositionAndRotation(p, Quaternion.LookRotation(Way(t))); b.Travel(speed, false);
            }
            if (!any) { Go(); next = Time.time + UnityEngine.Random.Range(70f, 120f); }
        }

        void Go() { walks = false; for (int i = 0; i < File; i++) { if (all[i] != null) { Breeze.Leaves(all[i].transform); Destroy(all[i].gameObject); } all[i] = null; } }
    }
}
