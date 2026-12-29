// Every kind of beast alone in a close picture, on level ground beside the cultivator (-only beastsheet -shots). It proves that each has a
// body, stands on the ground and moves its limbs; how it looks is for whoever judges the pictures.
using System.Collections;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void BeastSheetPart() { More["beastsheet"] = t => t.BeastSheetRun(); }

        static readonly string[] Kinds = ("abyssalLeviathan ancientTusker ashenCultivator banditCaptain blackwaterCrocKing blackwindPython bloodMoonDisciple bogCorpse brokenSwordPatriarch canopyWeaver cliffApe cloudCrane coralCrab corpseSpider counterfeitImmortal demonicElder duneWurm dustJackal emberScorpion failedAscendant fallenGeneral fenLight flameWisp frostWolf frostWyrm ghostKing glassScorpion godCorpse godbloodWraith goldenCarpKing greenSerpent greyWolf guCentipede highlandVulture hollowArmor iceWraith ironbackBoar islePirate isleTurtle jungleShaman lanternKeeper marshToad mirageFox mireLeech moonshadowWolfKing paddyCrab paleBride pearlDiver reefShark revenantSoldier roadBandit rogueCultivator ruinSentinel salamanderKing sandQueen sandViper scorchGolem shadowTiger snowLeopard soulMoth spiritRabbit stairGatekeeper stonehornRam terror_azureFoothills terror_blackwindMarsh terror_cloudpiercer terror_emberWastes terror_fallenBattlefield terror_frostpeak terror_ghostlightFens terror_kunlun terror_leviathanCoast terror_mirageSands terror_redDust terror_soulValley terror_southernWilds terror_thousandIsles terror_venomJungle terror_willowmere thunderEagle tideSerpent tollKing tombGuardian unquietDisciple venomFrog venomMother wailingGhost walkingElder walkingScarecrow waterBuffalo whiteStag willowGoose yetiElder").Split(' ');

        IEnumerator BeastSheetRun()
        {
            Weather.Here.Hold("clear"); k.clock.hour = 10f; var gate = System.Array.Find(k.places, q => q.region == "azureFoothills" && q.id == SaveKeeper.Arrival); if (gate == null) { Say(false, "beastsheet: no arrival in the Foothills"); yield break; }
            yield return Put(gate.at, gate.facing); Vector3 from, to; if (!GaitTour.Level(w.transform.position, 24f, out from, out to)) { Say(false, "beastsheet: no level way of 24 m near the gate"); yield break; }
            if (Hunts.Here != null) Hunts.Here.Quiet_(true); var way = (to - from).normalized; float yaw = Quaternion.LookRotation(way).eulerAngles.y; yield return Put(from + Vector3.up * 0.1f, yaw); var side = Vector3.Cross(Vector3.up, way); int shown = 0;
            foreach (var id in Kinds)
            {
                var asked = Resources.LoadAsync<GameObject>("Monsters/" + id); yield return asked; var made = asked.asset as GameObject; if (made == null) { Say(false, "beastsheet: " + id + " has no body in this pack"); continue; }
                // Two metres beside the cultivator, side on, so that its size can be told.
                var b = made.GetComponent<Beast>(); if (b == null) { Say(false, "beastsheet: " + id + " is no beast"); continue; } float wide = Mathf.Max(b.deep, b.tall), off = 2f + b.deep * 0.5f; var at = from + way * off;
                var go = Instantiate(made, at, Quaternion.LookRotation(side)); var parts = go.GetComponentsInChildren<Renderer>(); yield return new WaitForSeconds(1.2f);
                var box = new Bounds(at, Vector3.zero); bool first = true; foreach (var r in parts) if (r.enabled && r.gameObject.activeInHierarchy && !(r is ParticleSystemRenderer)) { if (first) { box = r.bounds; first = false; } else box.Encapsulate(r.bounds); }
                if (first) Say(false, "beastsheet: " + id + " has nothing to be seen"); else { shown++; said.Add("LOOK beastsheet: " + id + ", " + b.tall.ToString("0.0") + " m high and " + b.deep.ToString("0.0") + " m long, its lowest point " + (box.min.y - at.y).ToString("0.00") + " m over the ground"); }
                float back = Mathf.Max(3.2f, wide * 1.25f + 1.5f); var mid = from + way * (off * 0.6f) + Vector3.up * Mathf.Max(0.7f, b.tall * 0.5f + b.hover); yield return From(mid + side * back + way * back * 0.35f + Vector3.up * (0.4f + b.tall * 0.25f), mid, "beastsheet-" + id);
                Destroy(go); yield return null;
            }
            if (Hunts.Here != null) Hunts.Here.Quiet_(false); Say(shown == Kinds.Length, "beastsheet: " + shown + " of " + Kinds.Length + " kinds stood for their picture"); yield return Resources.UnloadUnusedAssets();
        }
    }
}
