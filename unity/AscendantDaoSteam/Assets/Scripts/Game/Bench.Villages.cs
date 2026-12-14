// The villages' part of the bench: in each, a run along its road among its people and a full turn in the middle of
// it; then through the mountain village's gatehouse and up the path through the rice terraces, on foot as a player.
using System.Collections;
using Unity.Profiling;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Bench
    {
        static readonly string[] VillageNames = { "riverside", "merchant", "farming", "hunter", "mountain", "mining" };
        static readonly Vector2[] VillageAt = { new Vector2(-540, -220), new Vector2(640, -40), new Vector2(-20, -640), new Vector2(-760, 640), new Vector2(470, 520), new Vector2(1060, 320) }; // metres east and north

        IEnumerator Land(Vector3 at)
        {
            var st = rig.streamer; var body = rig.walker.GetComponent<CharacterController>();
            at.y = st.CoarseHeight(at.x, at.z) + 40f; rig.walker.steerTo = null; rig.walker.enabled = false; body.enabled = false; rig.walker.transform.position = at;
            float until = Time.realtimeSinceStartup + 30f; yield return null; yield return null;
            while (st.Busy && Time.realtimeSinceStartup < until) yield return null;
            RaycastHit hit; if (Physics.Raycast(at + Vector3.up * 40f, Vector3.down, out hit, 200f, FollowCamera.Solid & ~(1 << 2), QueryTriggerInteraction.Ignore)) at = hit.point + Vector3.up * 0.1f;
            rig.walker.transform.position = at; body.enabled = true; rig.walker.enabled = true;
        }

        IEnumerator RunTo(Vector3 to, float give, System.Action<bool> done)
        {
            float stop = Time.time + give; var dir = to - rig.walker.transform.position; rig.follow.yaw = Mathf.Atan2(dir.x, dir.z) * Mathf.Rad2Deg; bool there = true;
            while (Flat(rig.walker.transform.position - to) > 0.9f)
            {
                if (Time.time > stop) { there = false; break; }
                var goal = to; goal.y = rig.walker.transform.position.y; rig.walker.steerTo = goal; rig.walker.steerRun = true; yield return null;
            }
            rig.walker.steerTo = null; done(there);
        }

        IEnumerator VillagesRun()
        {
            var crowd = FindAnyObjectByType<Crowd>(); if (crowd == null) yield break;
            var clock = DayClock.Now; float was = clock != null ? clock.hour : 10f; if (clock != null && was < 12f) { clock.hour = 10f; crowd.SettleAll(); }
            var draws = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Draw Calls Count"); var tris = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Triangles Count");
            bool ok = true;
            for (int v = 0; v < VillageAt.Length; v++)
            {
                var c = new Vector3(-VillageAt[v].x, 0, -VillageAt[v].y); long most = 0, mostTris = 0; int folk = 0;
                // Along the longest round anybody walks near the middle.
                int who = -1; for (int i = 0; i < crowd.people.Length; i++) { var p = crowd.people[i]; if (p.act == Crowd.Act.Walk && Flat(p.path[0] - c) < 90f && (who < 0 || p.path.Length > crowd.people[who].path.Length)) who = i; }
                if (who < 0) { Note("FAIL nobody walks in the " + VillageNames[v] + " village"); continue; }
                var way = crowd.people[who].path;
                section = "village: arriving"; yield return Land(way[0]); yield return new WaitForSeconds(1.5f);
                section = "village: " + VillageNames[v]; rig.follow.pitch = 12; bool through = true; float until = Time.time + 16f; var from = rig.walker.transform.position;
                System.Action look = () => { if (draws.Valid) most = System.Math.Max(most, draws.LastValue); if (tris.Valid) mostTris = System.Math.Max(mostTris, tris.LastValue); folk = Mathf.Max(folk, crowd.LiveCount); };
                for (int k = 2; k < way.Length / 2 && through && Time.time < until; k += 2) { yield return RunTo(way[k], 8f, r => through = r); look(); }
                yield return Shot("fh-village-" + VillageNames[v]);
                float yaw = rig.follow.yaw; rig.follow.pitch = 10;
                for (float t = 0; t < 6f; t += Time.deltaTime) { rig.follow.yaw = yaw + t * 60f; look(); yield return null; }
                Note((through ? "PASS" : "FAIL") + " " + VillageNames[v] + ": ran " + Flat(rig.walker.transform.position - from).ToString("0") + " m down its road" + (through ? "" : ", stopped at " + (-rig.walker.transform.position.x).ToString("0.0") + " E " + (-rig.walker.transform.position.z).ToString("0.0") + " N") + "; draw calls at most " + most + ", triangles " + mostTris.ToString("N0") + ", people drawn " + folk);
                ok &= through;
                if (VillageNames[v] != "mountain") continue;
                section = "village: through the gates"; int gates = 0, open = 0; var seen = new System.Collections.Generic.List<Transform>();
                foreach (var g in FindObjectsByType<LODGroup>(FindObjectsSortMode.None)) if (g.name.StartsWith("villageGate")) seen.Add(g.transform);
                foreach (var g in seen)
                {
                    var f = new Vector3(g.forward.x, 0, g.forward.z).normalized; var g0 = g.position; bool there = false; gates++;
                    yield return Land(g0 + f * 8f); yield return new WaitForSeconds(0.4f); yield return RunTo(g0 - f * 8f, 8f, r => there = r); if (there) open++;
                    if (gates == 1) yield return Shot("fh-village-gate");
                }
                Note((gates > 0 && open == gates ? "PASS " : "FAIL ") + open + " of " + gates + " of the mountain village's gatehouses walked through");
            }
            if (TerraceWay.Length > 0)
            {
                section = "village: up the rice terraces"; bool up = false; yield return Land(new Vector3(-TerraceWay[0].x, 0, -TerraceWay[0].y)); yield return new WaitForSeconds(1f); float low = rig.walker.transform.position.y;
                yield return RunTo(new Vector3(-TerraceWay[1].x, 0, -TerraceWay[1].y), 30f, r => up = r);
                Note((up ? "PASS" : "FAIL") + " up the path through the rice terraces: " + (rig.walker.transform.position.y - low).ToString("0.0") + " m climbed"); rig.follow.yaw += 180f; yield return new WaitForSeconds(1f); yield return Shot("fh-village-terraces");
            }
            draws.Dispose(); tris.Dispose();
            if (clock != null) { clock.hour = was; crowd.SettleAll(); }
        }

        /// <summary>The foot and the head of one of the terraces' paths, metres east and north (foothills-report.txt).</summary>
        static readonly Vector2[] TerraceWay = { new Vector2(-101.2f, -567.8f), new Vector2(-130.8f, -525.4f) };
    }
}
