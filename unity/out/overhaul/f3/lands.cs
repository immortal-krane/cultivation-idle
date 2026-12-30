// Batch f3, the part inside Unity (chain.py writes this file anew for each batch). Run as one execute_code call: codedom, safety_checks false.
// Can be run again after a crash: regions built since 2026-12-27 15:00:00 are kept.
string log = "C:/Users/keife/Project/cultivation-idle/unity/out/overhaul/f3/lands.log"; var ids = new string[] { "venomJungle", "southernWilds", "azureFoothills", "mirageSands", "fallenBattlefield", "blackwindMarsh" }; var from = System.DateTime.Parse("2026-12-27 15:00:00", System.Globalization.CultureInfo.InvariantCulture); var start = System.DateTime.Now;
var good = new System.Collections.Generic.List<string>(); var bad = new System.Collections.Generic.List<string>();
System.Action<string> say = delegate(string s) { System.IO.File.AppendAllText(log, System.DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss ") + s.Replace("\r", "").Replace("\n", " / ") + "\n"); UnityEngine.Debug.Log("[Batch] " + s); };
System.Func<System.Exception, string> why = delegate(System.Exception e) { var t = e.ToString(); return t.Length > 700 ? t.Substring(0, 700) : t; };
System.Func<string, System.DateTime, bool> fresh = delegate(string f, System.DateTime t) { return System.IO.File.Exists(f) && System.IO.File.GetLastWriteTime(f) >= t; };
System.Action clean = delegate { UnityEditor.EditorUtility.UnloadUnusedAssetsImmediate(); System.GC.Collect(); };
System.Func<string, System.DateTime, string> wrong = delegate(string id, System.DateTime t)
{
    string report = "../out/" + id + "-report.txt"; if (!fresh(report, t)) return "no report was written";
    foreach (var l in System.IO.File.ReadAllLines(report)) if (l.StartsWith("STOPPED: ")) return l;
    return fresh("Assets/World/Built/" + id + "/Land.asset", t) ? null : "it has no Land.asset";
};
say("UNITY started: " + string.Join(", ", ids));
foreach (var id in ids)
{
    if (wrong(id, from) == null) { good.Add(id); say("LAND " + id + " was built already"); continue; }
    var t = System.DateTime.Now; say("BUILDING " + id); string fault;
    try { AscendantDao.EditorTools.FoothillsBuilder.BuildLands("batch f3 " + id, id); fault = wrong(id, t.AddSeconds(-2)); } catch (System.Exception e) { fault = why(e); }
    if (fault == null) { good.Add(id); say("LAND " + id + " built in " + (System.DateTime.Now - t).TotalMinutes.ToString("0.0") + " min"); }
    else // half a region must not be joined into the world: without its Land.asset it is left out
    {
        bad.Add(id); say("FAILED land " + id + ": " + (fault.Length > 700 ? fault.Substring(0, 700) : fault));
        try { if (System.IO.File.Exists("Assets/World/Built/" + id + "/Land.asset")) UnityEditor.AssetDatabase.DeleteAsset("Assets/World/Built/" + id + "/Land.asset"); } catch (System.Exception e) { say("STOPPED: " + id + " is half built and could not be taken out of the world: " + why(e)); return "STOPPED"; }
    }
    try { clean(); } catch (System.Exception e) { say("NOTE cleaning memory: " + why(e)); }
}
if (good.Count == 0) { say("STOPPED: no region of the batch was built"); return "STOPPED"; }
try { var t = System.DateTime.Now; say("JOINING the world"); AscendantDao.EditorTools.FoothillsBuilder.BuildWorld(); say("WORLD joined in " + (System.DateTime.Now - t).TotalMinutes.ToString("0.0") + " min"); }
catch (System.Exception e) { say("STOPPED: the world could not be joined: " + why(e)); return "STOPPED"; }
try { AscendantDao.EditorTools.LandCheck.Borders(); say("CHECK " + System.IO.File.ReadAllLines("../out/border-check.txt")[0]); } catch (System.Exception e) { say("FAILED border check: " + why(e)); }
foreach (var id in good)
{
    try { AscendantDao.EditorTools.LandCheck.All(id, "batch f3 checks " + id); } catch (System.Exception e) { say("FAILED checks of " + id + ": " + why(e)); }
    foreach (var n in new string[] { "village", "way", "place", "road", "camera" })
    {
        string f = "../out/" + (id == "azureFoothills" ? "" : id + "-") + n + "-check.txt"; if (!fresh(f, start)) { say("FAILED check " + n + " of " + id + " wrote nothing"); continue; }
        var l = System.IO.File.ReadAllLines(f); say("CHECK " + id + " " + n + ": " + (l.Length > 0 ? l[0] : "empty"));
    }
    try { clean(); } catch (System.Exception e) { say("NOTE cleaning memory: " + why(e)); }
}
try { AscendantDao.EditorTools.FoothillsBuilder.PressSheets(); say("SHEETS pressed"); } catch (System.Exception e) { say("FAILED sheets: " + why(e)); }
say("LANDS DONE: " + string.Join(", ", good.ToArray()) + (bad.Count > 0 ? "; LEFT OUT: " + string.Join(", ", bad.ToArray()) : "")); return "DONE";
