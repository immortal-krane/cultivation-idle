// What a slow frame was doing. While a bench runs, a stopwatch is set between every part of the engine's
// own loop, and whenever a frame takes longer than SlowMs its longest parts go into the log with what else
// was going on: rubbish collected, memory read in, how much of the frame the main thread really worked,
// whether the whole computer stood still, which program was in front and how long since a key or the mouse.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using Unity.Profiling;
using UnityEngine;
using UnityEngine.LowLevel;

namespace AscendantDao.Game
{
    public sealed partial class Bench
    {
        const float SlowMs = 18f;
        readonly StringBuilder slow = new StringBuilder();
        int slowCount, waitPart = -1;
        /// <summary>Each frame without the wait for Windows to put the last picture on the screen: what the game itself is to blame for.</summary>
        readonly List<float> ownWork = new List<float>();

        static readonly List<string> partNames = new List<string>();
        static long[] partTicks;
        static long lastTick; static int lastPart;

        long frameTick, lastCycles; ulong lastRead; uint lastFaults; int lastGc;
        IntPtr lastFront;
        ProfilerRecorder drawn;
        Thread canary; volatile bool canaryStop; long canaryWorst;

        static void Split(int part)
        {
            long now = Stopwatch.GetTimestamp();
            partTicks[lastPart] += now - lastTick;
            lastTick = now; lastPart = part;
        }

        void WatchSlow()
        {
            var loop = PlayerLoop.GetCurrentPlayerLoop();
            partNames.Clear(); partNames.Add("between");
            for (int i = 0; i < loop.subSystemList.Length; i++)
            {
                var top = loop.subSystemList[i]; var subs = top.subSystemList;
                if (subs == null) continue;
                var with = new PlayerLoopSystem[subs.Length * 2];
                for (int k = 0; k < subs.Length; k++)
                {
                    int id = partNames.Count; partNames.Add((top.type != null ? top.type.Name : "?") + "." + (subs[k].type != null ? subs[k].type.Name : "?"));
                    with[k * 2] = new PlayerLoopSystem { type = typeof(Bench), updateDelegate = () => Split(id) };
                    with[k * 2 + 1] = subs[k];
                }
                top.subSystemList = with; loop.subSystemList[i] = top;
            }
            waitPart = partNames.IndexOf("TimeUpdate.WaitForLastPresentationAndUpdateTime");
            partTicks = new long[partNames.Count]; lastTick = frameTick = Stopwatch.GetTimestamp(); lastPart = 0;
            PlayerLoop.SetPlayerLoop(loop);
            // A thread that does nothing but wake every millisecond: if it sleeps through as well, it was not the game.
            canary = new Thread(() =>
            {
                long was = Stopwatch.GetTimestamp();
                while (!canaryStop)
                {
                    Thread.Sleep(1); long now = Stopwatch.GetTimestamp();
                    if (now - was > Interlocked.Read(ref canaryWorst)) Interlocked.Exchange(ref canaryWorst, now - was);
                    was = now;
                }
            }) { IsBackground = true, Priority = System.Threading.ThreadPriority.AboveNormal };
            canary.Start();
            drawn = ProfilerRecorder.StartNew(ProfilerCategory.Render, "Draw Calls Count");
            File.WriteAllText(Path.Combine(outDir, "slow.txt"), "");
            Say("Slow frames (over " + SlowMs + " ms), each with its longest parts:");
        }

        void OnDestroy() { canaryStop = true; drawn.Dispose(); }

        /// <summary>Into the report, and at once into slow.txt with the time of day, to set beside what else the computer was doing.</summary>
        void Say(string line) { slow.AppendLine(line); File.AppendAllText(Path.Combine(outDir, "slow.txt"), DateTime.Now.ToString("HH:mm:ss.fff ", CultureInfo.InvariantCulture) + line + Environment.NewLine); }

        void OnApplicationFocus(bool on) { if (partTicks != null) Say("  t " + F(Time.realtimeSinceStartup) + "  the game " + (on ? "comes to" : "leaves") + " the front"); }

        /// <summary>-bench soak [-seconds 120]: stands in the market turning slowly, with nothing loading, to see what else can hold a frame up.</summary>
        IEnumerator Soak()
        {
            yield return FindRig();
            if (rig == null) yield break;
            section = "soak: settling";
            while (rig.Holding || rig.streamer.Busy) yield return null;
            var body = rig.walker.GetComponent<CharacterController>();
            body.enabled = false; rig.walker.transform.position = new Vector3(11f, rig.streamer.CoarseHeight(11f, 18.4f) + 4f, 18.4f); body.enabled = true;
            rig.follow.handsOff = true; rig.follow.yaw = 90; rig.follow.pitch = 12;
            yield return new WaitForSeconds(6f);
            section = "soak: standing";
            float seconds; if (!float.TryParse(Route.Arg("-seconds"), NumberStyles.Float, CultureInfo.InvariantCulture, out seconds)) seconds = 120f;
            float until = Time.time + seconds;
            while (Time.time < until) { rig.follow.yaw += 10f * Time.deltaTime; yield return null; }
        }

        static string F(double v) { return v.ToString("0.0", CultureInfo.InvariantCulture); }

        /// <summary>Called first thing in the bench's Update: everything since the last call is one frame.</summary>
        void SlowFrame()
        {
            if (partTicks == null) return;
            long now = Stopwatch.GetTimestamp(); double ms = 1000.0 / Stopwatch.Frequency;
            partTicks[lastPart] += now - lastTick; lastTick = now;
            double took = (now - frameTick) * ms; frameTick = now;
            if (Time.frameCount >= 3) ownWork.Add((float)(took - (waitPart >= 0 ? partTicks[waitPart] * ms : 0)));
            long gap = Interlocked.Exchange(ref canaryWorst, 0);
            int gc = GC.CollectionCount(0);
#if UNITY_STANDALONE_WIN && !UNITY_EDITOR
            ulong cycles; QueryThreadCycleTime(GetCurrentThread(), out cycles);
            IoCounters io; GetProcessIoCounters(GetCurrentProcess(), out io);
            MemoryCounters mem; mem = default; mem.cb = (uint)Marshal.SizeOf(typeof(MemoryCounters)); K32GetProcessMemoryInfo(GetCurrentProcess(), out mem, mem.cb);
            var front = GetForegroundWindow();
            if (front != lastFront) { lastFront = front; Say("  t " + F(Time.realtimeSinceStartup) + "  now in front: " + NameOf(front)); }
            if (took > SlowMs && Time.frameCount > 5)
            {
                slowCount++;
                var ids = new List<int>(); for (int i = 0; i < partTicks.Length; i++) ids.Add(i);
                ids.Sort((a, b) => partTicks[b].CompareTo(partTicks[a]));
                var sb = new StringBuilder("  t " + F(Time.realtimeSinceStartup) + "  " + F(took) + " ms in " + section + ":");
                for (int i = 0; i < 4; i++) sb.Append(" " + partNames[ids[i]] + " " + F(partTicks[ids[i]] * ms) + ";");
                LastInput li = default; li.cbSize = 8; GetLastInputInfo(ref li);
                sb.Append(" draw calls " + (drawn.Valid ? drawn.LastValue : 0) + ";");
                sb.Append(" main thread worked " + ((cycles - (ulong)lastCycles) / 1e6).ToString("0", CultureInfo.InvariantCulture) + " M cycles; longest sleep of the idle thread " + F(gap * ms)
                    + " ms; collections " + (gc - lastGc) + "; read " + ((io.readBytes - lastRead) / 1024) + " kB; page faults " + (mem.faults - lastFaults)
                    + "; last key or mouse " + ((uint)Environment.TickCount - li.dwTime) + " ms ago; front " + NameOf(front) + "; tiles " + (rig != null && rig.streamer != null ? (rig.streamer.Busy ? "loading, " : "still, ") + rig.streamer.Unloads + " out" : "none"));
                Say(sb.ToString());
                // Seen from here on, what writing this down costs is not the next frame's.
                QueryThreadCycleTime(GetCurrentThread(), out cycles);
            }
            lastCycles = (long)cycles; lastRead = io.readBytes; lastFaults = mem.faults;
#endif
            lastGc = gc;
            Array.Clear(partTicks, 0, partTicks.Length);
        }

#if UNITY_STANDALONE_WIN && !UNITY_EDITOR
        static string NameOf(IntPtr window)
        {
            if (window == IntPtr.Zero) return "nothing";
            uint pid; GetWindowThreadProcessId(window, out pid);
            if (pid == (uint)Process.GetCurrentProcess().Id) return "the game";
            try { return Process.GetProcessById((int)pid).ProcessName; } catch { return "a program"; }
        }

        struct IoCounters { public ulong readOps, writeOps, otherOps, readBytes, writeBytes, otherBytes; }
        struct MemoryCounters { public uint cb, faults; public UIntPtr peakWorking, working, a, b, c, d, pagefile, peakPagefile; }
        struct LastInput { public uint cbSize, dwTime; }
        [DllImport("kernel32.dll")] static extern IntPtr GetCurrentThread();
        [DllImport("kernel32.dll")] static extern IntPtr GetCurrentProcess();
        [DllImport("kernel32.dll")] static extern bool QueryThreadCycleTime(IntPtr thread, out ulong cycles);
        [DllImport("kernel32.dll")] static extern bool GetProcessIoCounters(IntPtr process, out IoCounters io);
        [DllImport("kernel32.dll")] static extern bool K32GetProcessMemoryInfo(IntPtr process, out MemoryCounters mem, uint size);
        [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr window, out uint pid);
        [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref LastInput info);
#endif
    }
}
