// New land coming in, measured: a flight at the fastest the sword goes, over every border on the way and the middle of every region there is.
//
//   AscendantDao.exe -bench stream -out <dir> [-lighter] [-regions 6] [-rounds 2]
//
// From the plaza to the nearest region, on to the nearest not yet seen, and home; a second round, if asked, shows whether memory goes on growing.
// frametimes.md says PASS or FAIL: no picture over 50 ms of the game's own work, the ground under the flyer always in and solid. It ends with 1 on a FAIL.
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using Unity.Profiling;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class Bench
    {
        const float StreamLimit = 50f;
        bool streamFailed;

        void Judge(bool good, string what) { Note((good ? "PASS " : "FAIL ") + what); if (!good) streamFailed = true; }

        IEnumerator StreamRun()
        {
            yield return FindRig(); if (rig == null) { streamFailed = true; yield break; }
            var st = rig.streamer; section = "stream: the ring filling"; float until = Time.realtimeSinceStartup + 120f;
            while ((rig.Holding || st.Busy) && Time.realtimeSinceStartup < until) yield return null;
            yield return new WaitForSeconds(2f);

            // The tile nearest the middle of each region, and the way through them.
            var left = new List<KeyValuePair<string, Vector3>>(); var home = rig.walker.transform.position; string homeId = TileStreamer.HereId;
            for (int i = 0; i < st.lands.Length; i++)
            {
                if (st.lands[i].id == homeId) continue;
                var sum = Vector3.zero; int n = 0; foreach (var t in st.tiles) if (t.land == i) { sum += new Vector3((t.a + 0.5f) * st.size, 0, (t.b + 0.5f) * st.size); n++; }
                if (n == 0) continue;
                var mid = sum / n; var best = mid; float near = float.MaxValue;
                foreach (var t in st.tiles) if (t.land == i) { var c = new Vector3((t.a + 0.5f) * st.size, 0, (t.b + 0.5f) * st.size); if ((c - mid).sqrMagnitude < near) { near = (c - mid).sqrMagnitude; best = c; } }
                left.Add(new KeyValuePair<string, Vector3>(st.lands[i].id, best));
            }
            int most, rounds; if (!int.TryParse(Route.Arg("-regions"), out most)) most = 99; if (!int.TryParse(Route.Arg("-rounds"), out rounds)) rounds = 1;
            var way = new List<KeyValuePair<string, Vector3>>(); var from = home;
            while (left.Count > 0 && way.Count < most) { int k = 0; for (int i = 1; i < left.Count; i++) if (Flat(left[i].Value - from) < Flat(left[k].Value - from)) k = i; way.Add(left[k]); from = left[k].Value; left.RemoveAt(k); }
            if (way.Count == 0) { Judge(false, "there is only one region in this build: no border to fly over"); yield break; }
            way.Add(new KeyValuePair<string, Vector3>(homeId, home));

            rig.walker.enabled = false; rig.walker.GetComponent<CharacterController>().enabled = false; rig.follow.pitch = 22;
            var mem = ProfilerRecorder.StartNew(ProfilerCategory.Memory, "System Used Memory"); System.Func<string> memory = () => mem.Valid ? mem.LastValue / 1048576 + " MB" : "not counted";
            Note("memory at the start: " + memory()); float worstOfAll = 0f, missing = 0f, letGo = -9f; int over = 0, holes = 0, borders = 0; from = home;
            for (int round = 0; round < rounds; round++)
                foreach (var to in way)
                {
                    section = "stream: round " + (round + 1) + ", to " + to.Key; float len = Flat(to.Value - from), done = 0f, worst = 0f, look = 0f; var d = to.Value - from; d.y = 0; d = d.normalized; int gc = System.GC.CollectionCount(0), outWas = st.Unloads;
                    rig.follow.yaw = Mathf.Atan2(d.x, d.z) * Mathf.Rad2Deg; string here = TileStreamer.HereId; var p = from; bool first = true;
                    while (done < len)
                    {
                        int tidied = st.Tidied; done = Mathf.Min(len, done + 30f * Time.deltaTime); p = from + d * done; p.y = st.CoarseHeight(p.x, p.z) + 60f;
                        rig.walker.transform.SetPositionAndRotation(p, Quaternion.LookRotation(d)); yield return null;
                        // Bench.Update has just put the last picture's own work at the end of the list.
                        float ms = first || ownWork.Count == 0 ? 0f : ownWork[ownWork.Count - 1]; first = false; if (st.Tidied != tidied) letGo = Time.unscaledTime; worst = Mathf.Max(worst, ms);
                        if (ms > StreamLimit) { over++; Note("  " + ms.ToString("0.0", CultureInfo.InvariantCulture) + " ms at " + (-p.x).ToString("0") + " E, " + (-p.z).ToString("0") + " N in " + TileStreamer.HereId + (Time.unscaledTime - letGo < 2f ? ", letting go of what nobody uses" : "")); }
                        if (TileStreamer.HereId != here) { here = TileStreamer.HereId; borders++; }
                        if (!st.Ready) missing += Time.unscaledDeltaTime;
                        else if (st.Has(p) && (look += Time.unscaledDeltaTime) > 0.25f) { look = 0f; if (!Physics.Raycast(p, Vector3.down, 400f, FollowCamera.Solid, QueryTriggerInteraction.Ignore)) { holes++; if (holes < 6) Note("  nothing solid below at " + (-p.x).ToString("0") + " E, " + (-p.z).ToString("0") + " N"); } }
                    }
                    worstOfAll = Mathf.Max(worstOfAll, worst); from = to.Value;
                    Note(to.Key + ": " + len.ToString("0") + " m, worst " + worst.ToString("0.0", CultureInfo.InvariantCulture) + " ms, " + (st.Unloads - outWas) + " tiles gone, rubbish collected " + (System.GC.CollectionCount(0) - gc) + " times, memory " + memory());
                }
            Judge(over == 0, "no picture over " + StreamLimit.ToString("0") + " ms while flying at 30 m/s: " + over + " over, worst " + worstOfAll.ToString("0.0", CultureInfo.InvariantCulture) + " ms");
            Judge(borders > 0, "flew over " + borders + " borders"); Judge(missing <= 0f, "the ground below was always in: missing for " + missing.ToString("0.00", CultureInfo.InvariantCulture) + " s");
            Judge(holes == 0, "and always solid: " + holes + " times it was not"); Note("what nobody used was let go " + st.Tidied + " times; " + st.loadSeconds.Count + " tiles in, " + st.Unloads + " out");
            mem.Dispose();
        }
    }
}
