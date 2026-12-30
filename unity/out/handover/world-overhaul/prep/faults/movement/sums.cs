using System; using UnityEngine; using AscendantDao.Game;
static class Dry { static int bad; static void Say(bool g, string s) { if (!g) bad++; Console.WriteLine((g ? "PASS " : "FAIL ") + s); }
 static bool Old(float d, float n, float m) { return d > m && d > n - 0.002f; }
 static void Main() {
  foreach (int fps in new[] { 20, 30, 60, 144, 200 }) { float y = 0; for (int i = 0; i < fps; i++) y += FollowCamera.Held(new Vector2(2.2f, 0), true, 1f / fps).x; Say(Math.Abs(y - 132) < 0.5, "stick at " + fps + ": " + y.ToString("0") + " degrees a second (before " + (2.2f * fps).ToString("0") + ")"); }
  Say(FollowCamera.Held(new Vector2(3, 1), false, 0.005f) == new Vector2(3, 1), "the mouse as before");
  // One walks on beds of several slopes (metres down for one along), from several depths; the body was read 4 cm high before.
  foreach (float slope in new[] { 0f, -0.03f, -0.08f }) { bool old = Old(1.35f + slope * 0.45f, 1.31f, 1.15f), now = Waters.Refused(1.35f + slope * 0.45f, 1.35f, 1.15f); Say(old && !now, "1.35 m deep, rising " + -slope * 100 + " in 100: before " + (old ? "stuck" : "goes") + ", now " + (now ? "stuck" : "goes")); }
  foreach (float slope in new[] { 0.01f, 0.05f, 0.3f }) { float d = 0.5f; for (int i = 0; i < 200000 && !Waters.Refused(d + slope * 0.45f, d, 1.15f); i++) d += slope * 0.03f; Say(d <= 1.151f, "wading out on a bed that sinks " + slope * 100 + " in 100 ends at " + d.ToString("0.00") + " m"); }
  { float d = 1.0f; for (int i = 0; i < 2000000 && !Waters.Refused(d + 0.002f * 0.45f, d, 1.15f); i++) d += 0.002f * 0.03f; Say(d < 1.56f, "even where it sinks by 2 mm a metre: at most " + d.ToString("0.00")); }
  Environment.Exit(bad); } }
