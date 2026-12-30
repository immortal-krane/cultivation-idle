import subprocess
S='Assets/Scripts/Game/'; X='../out/overhaul/f1/try/'
def do(name,pairs):
    t=open(S+name,encoding='utf8',newline='').read(); nl='\r\n' if '\r\n' in t else '\n'
    for a,b in pairs:
        a=a.replace('\n',nl); b=b.replace('\n',nl); assert t.count(a)==1,(name,t.count(a),a[:80]); t=t.replace(a,b)
    open(X+name,'w',encoding='utf8',newline='').write(t)
do('Weather.cs',[
('string held; SaveKeeper keeper;','string held; bool violent; Material second; SaveKeeper keeper;'),
('        public float Wind { get; private set; }\n','        public float Wind { get; private set; }\n        /// <summary>How far rain or blown sand is a violent one, 0 to 1: longer and brighter streaks, and twice as many.</summary>\n        public float Hard { get; private set; }\n        /// <summary>For the checks: what is violent falls as the ordinary does (-softrain), to compare.</summary>\n        [NonSerialized] public bool soft = Route.Flag("-softrain") || old;\n'),
('        /// <summary>Keeps to one kind from now on, already in full: "rain", "violent:rain".</summary>','        /// <summary>Keeps to one kind from now on, already in full: "light:rain", "rain", "violent:rain".</summary>'),
('held = kind; Now = kind.StartsWith("violent:") ? Looks(kind.Substring(8), 1f, true, 0) : Looks(kind, 0.6f, false, 0);','held = kind; violent = kind.StartsWith("violent:"); Now = violent ? Looks(kind.Substring(8), 1f, true, 0) : kind.StartsWith("light:") ? Looks(kind.Substring(6), 0.25f, false, 0) : Looks(kind, 0.6f, false, 0);'),
('if (drift != null) Destroy(drift); if (wisps','if (second != null) Destroy(second); if (drift != null) Destroy(drift); if (wisps'),
('told = sky; var violent = sky["violent"];','told = sky; var fierce = sky["violent"]; violent = fierce != null && fierce.Bool;'),
('(float)sky["strength"].Number, violent != null && violent.Bool, (int)','(float)sky["strength"].Number, violent, (int)'),
('? 0f : Now.fall, part); // the sky closes first\n','? 0f : Now.fall, part); // the sky closes first\n            float hard = Mathf.MoveTowards(Hard, violent && !soft && (Now.falls == Falls.Rain || Now.falls == Falls.Dust) ? 1f : 0f, part); if (hard != Hard) { Hard = hard; Dress(); }\n'),
('            Graphics.RenderMesh(p, mesh, 0, Matrix4x4.identity);\n        }\n\n        /// <summary>What the wind','''            Graphics.RenderMesh(p, mesh, 0, Matrix4x4.identity);
            if (Hard < 0.01f || falling != Falls.Rain && falling != Falls.Dust) return;
            // The same streaks once more, half a box aside, as many of them as it is violent.
            if (second == null) second = new Material(fall) { name = "Fall again" };
            second.SetFloat(FallId, falls * Hard); second.SetVector(WindId, gust); second.SetVector(BlownId, blown + new Vector3(Box * 0.37f, 0f, Box * 0.61f)); second.SetVector(LookId, fall.GetVector(LookId)); second.SetColor(TintId, fall.GetColor(TintId));
            p.material = second; Graphics.RenderMesh(p, mesh, 0, Matrix4x4.identity);
        }

        /// <summary>What the wind'''),
('static readonly bool still = Route.Flag("-nodrift");','static readonly bool still = Route.Flag("-nodrift"), old = Route.Flag("-oldrain"); // asked once: it fetches the whole command line'),
('            if (Route.Flag("-oldrain"))','''            // A violent one has to read as one in a still picture. Never its speed: the streaks' places are worked out from it, and would jump.
            if (falling == Falls.Rain) { look.y = Mathf.Lerp(look.y, 0.0075f, Hard); look.z = Mathf.Lerp(look.z, 0.62f, Hard); tint.a = Mathf.Lerp(tint.a, 0.72f, Hard); }
            else if (falling == Falls.Dust) { look.z = Mathf.Lerp(look.z, 0.42f, Hard); tint.a = Mathf.Lerp(tint.a, 0.52f, Hard); }
            if (old)'''),
])
do('LastLandsTour.Rain.cs',[
('foreach (var kind in new[] { "rain", "violent:rain", "violent:dust" })','foreach (var kind in new[] { "light:rain", "rain", "violent:rain", "dust", "violent:dust" })'),
('Say(look.y <= 0.0101f && look.z <= 0.36f, "rain: " + kind + " falls in streaks "','bool hard = kind.StartsWith("violent:") && !Weather.Here.soft; Say(look.y <= 0.0101f && (hard ? look.z > 0.4f && look.z < 0.7f && Weather.Here.Hard > 0.99f : look.z <= 0.36f && Weather.Here.Hard < 0.01f), "rain: " + kind + " falls in streaks "'),
('yield return From(eye, you + Vector3.up, "rain-" + kind.Replace(":", "-"));','yield return From(eye, you + Vector3.up, "rain-" + kind.Replace(":", "-")); if (kind.StartsWith("violent:")) { Weather.Here.soft = !Weather.Here.soft; Weather.Here.Hold(kind); yield return new WaitForSeconds(1.5f); yield return From(eye, you + Vector3.up, "rain-" + kind.Replace(":", "-") + "-soft"); yield return From(you + new Vector3(0f, 1.7f, 0f), you + new Vector3(-20f, 1.5f, -12f), "rain-" + kind.Replace(":", "-") + "-soft-far"); Weather.Here.soft = !Weather.Here.soft; Weather.Here.Hold(kind); yield return new WaitForSeconds(1.5f); yield return From(you + new Vector3(0f, 1.7f, 0f), you + new Vector3(-20f, 1.5f, -12f), "rain-" + kind.Replace(":", "-") + "-far"); }'),
('Weather.Here.stilled = 0f; Weather.Here.Hold("clear");','Weather.Here.stilled = 0f; foreach (var kind in new[] { "violent:rain", "violent:dust" }) { Weather.Here.Hold(kind); yield return Cost("what makes " + kind + " violent", off => { Weather.Here.soft = off; Weather.Here.Hold(kind); }, eye, you + Vector3.up); Weather.Here.soft = false; } Weather.Here.Hold("clear");'),
])
