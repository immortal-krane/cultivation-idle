// At a stall the use key means the seller one faces, not whoever is buying beside them (-only stallseller; Folk.cs, Find). At up to five stalls of the
// Foothills' town with somebody buying: stood so that the buyer is the nearer and the seller is faced, then turned to the buyer. At one of them the key is pressed.
using System;
using System.Collections;
using System.Linq;
using UnityEngine;
using UnityEngine.InputSystem;

namespace AscendantDao.Game
{
    public sealed partial class LastLandsTour
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)] static void StallSellerPart() { More["stallseller"] = t => t.StallSellerRun(); }

        static int StallBuyer(Crowd crowd, int seller)
        {
            for (int j = 0; j < crowd.people.Length; j++)
                if (j != seller && crowd.people[j].act != Crowd.Act.Keep && crowd.Shown(j) != null && crowd.Free(j) && Low(crowd.Shown(j).position - crowd.Shown(seller).position).magnitude < 3.5f && Mathf.Abs(crowd.Shown(j).position.y - crowd.Shown(seller).position.y) < 1f) return j;
            return -1;
        }

        /// <summary>Where the buyer is the nearer, the seller within reach, and the two well apart to the eye.</summary>
        static bool StallSpot(Vector3 seller, Vector3 buyer, out Vector3 stand)
        {
            for (float far = 0.7f; far <= 1.6f; far += 0.15f)
                for (int i = 0; i < 24; i++)
                {
                    var p = buyer + Quaternion.Euler(0f, i * 15f, 0f) * Vector3.forward * far; RaycastHit hit; if (!Physics.Raycast(p + Vector3.up * 1f, Vector3.down, out hit, 2.5f, LaneSolid, QueryTriggerInteraction.Ignore) || Mathf.Abs(hit.point.y - seller.y) > 1f) continue;
                    var at = hit.point; float toSeller = Low(seller - at).magnitude, toBuyer = Low(buyer - at).magnitude; if (toSeller > 2.05f || toBuyer > toSeller - 0.3f || toBuyer < 0.6f || Vector3.Angle(Low(seller - at), Low(buyer - at)) < 55f) continue;
                    if (Physics.OverlapCapsule(at + Vector3.up * 0.55f, at + Vector3.up * 1.5f, 0.3f, LaneSolid, QueryTriggerInteraction.Ignore).Any(c => !(c is CharacterController))) continue;
                    stand = at; return true;
                }
            stand = buyer; return false;
        }

        IEnumerator StallFace(Vector3 at) { w.transform.rotation = Quaternion.LookRotation(Low(at - w.transform.position)); k.rig.follow.yaw = w.transform.eulerAngles.y; yield return new WaitForSeconds(1.2f); }

        IEnumerator StallSellerRun()
        {
            Keys(); const string Land_ = "azureFoothills"; var gate = k.Spot(Land_, SaveKeeper.Arrival); if (gate == null || Folk.Here == null) { Say(false, "stallseller: there is no town or nobody to speak to in this build"); yield break; }
            Weather.Here.Hold("clear"); float wasHour = k.clock.hour; bool wasRunning = k.clock.running; k.clock.running = false; k.clock.hour = 10f;
            yield return Put(gate.at, gate.facing); yield return Until(() => Land.Of(Land_) != null && Land.Of(Land_).crowd != null, 60f);
            var land = Land.Of(Land_); if (land == null || land.crowd == null) { Say(false, "stallseller: nobody lives in the Foothills"); k.clock.hour = wasHour; yield break; }
            var crowd = land.crowd; crowd.SettleAll(); var body = w.GetComponent<CharacterController>(); int stalls = 0, looked = 0, faced = 0; bool pressed = false;
            var sellers = Enumerable.Range(0, crowd.people.Length).Where(i => crowd.people[i].act == Crowd.Act.Keep && Low(crowd.Where(i) - gate.at).magnitude < 160f).OrderBy(i => Low(crowd.Where(i) - gate.at).sqrMagnitude).ToList();
            foreach (var s in sellers)
            {
                if (stalls >= 5 || looked >= 9) break;
                var from = crowd.Where(s) + Quaternion.Euler(0f, crowd.people[s].yaw, 0f) * Vector3.forward * 5f; yield return Put(from, crowd.people[s].yaw); k.rig.follow.yaw = crowd.people[s].yaw; // their back to the seller: nobody is drawn close by while one looks their way
                yield return Until(() => crowd.Shown(s) != null, 8f); if (crowd.Shown(s) == null) continue; looked++;
                yield return Until(() => StallBuyer(crowd, s) >= 0, 20f); int b = StallBuyer(crowd, s); if (b < 0) { said.Add("LOOK stallseller: nobody bought at the keeper " + s + " at " + SaveCheck.At(crowd.Where(s)) + " in 20 s"); continue; }
                Vector3 seller = crowd.Shown(s).position, buyer = crowd.Shown(b).position, stand; if (!StallSpot(seller, buyer, out stand)) { said.Add("LOOK stallseller: at keeper " + s + " there is no place to stand with the buyer nearer and the seller apart from them"); continue; }
                body.enabled = false; w.transform.position = stand + Vector3.up * 0.05f; body.enabled = true; yield return StallFace(seller);
                if (crowd.Shown(b) == null || crowd.Shown(s) == null || Low(crowd.Shown(b).position - buyer).magnitude > 0.3f) { said.Add("LOOK stallseller: the buyer at keeper " + s + " walked off before it could be asked"); continue; }
                stalls++; string him = "|" + b, meant = Folk.Here.Near_; bool atStall = RoomThings.Stall(k, w.transform.position);
                // The seller: their own name at the counter, or the stall that answers for whoever keeps it.
                bool right = meant.StartsWith("towns|", StringComparison.Ordinal) && meant.EndsWith("|" + s + "|keep", StringComparison.Ordinal) || atStall && meant.StartsWith("room|", StringComparison.Ordinal);
                Say(right, "stallseller: stall " + stalls + " (keeper " + s + " at " + SaveCheck.At(seller) + "), the seller faced " + Low(seller - w.transform.position).magnitude.ToString("0.0") + " m off and the buyer " + Low(buyer - w.transform.position).magnitude.ToString("0.0") + " m: the key means \"" + meant + "\", \"" + Folk.Here.Line + "\""); if (right) faced++;
                yield return Shot("stallseller-" + stalls);
                if (right && !pressed)
                {
                    yield return Until(() => Folk.Here.Says && Folk.Here.Line != "", 6f); yield return Press(Key.E, 0.3f); yield return Until(() => Folk.Here.PageOpen || Folk.Here.Spoke != "", 8f); yield return new WaitForSeconds(0.8f);
                    string page = Folk.Here.PageOf; if (page == "" && Folk.Here.Spoke != "") said.Add("LOOK stallseller: the key at stall " + stalls + " got words and no page (a shut counter?): " + Folk.Here.Spoke);
                    else { pressed = true; Say(page == meant, "stallseller: the use key there opens the seller's page (\"" + k.Hud.Page + "\", " + (page == "" ? "nothing opened" : page) + ")"); yield return Shot("stallseller-shop"); }
                    k.Hud.CloseAll(); yield return new WaitForSeconds(1f);
                }
                yield return StallFace(buyer);
                if (crowd.Shown(b) == null || Low(crowd.Shown(b).position - buyer).magnitude > 0.3f) { said.Add("LOOK stallseller: the buyer at stall " + stalls + " walked off before they could be faced"); continue; }
                meant = Folk.Here.Near_;
                if (meant == "") said.Add("LOOK stallseller: stall " + stalls + ", the buyer faced: the key means nothing, so this says nothing");
                else Say(!meant.EndsWith("|" + s + "|keep", StringComparison.Ordinal) && !meant.StartsWith("room|", StringComparison.Ordinal), "stallseller: stall " + stalls + ", the buyer faced: the key means " + (meant.EndsWith(him, StringComparison.Ordinal) ? "the buyer" : "not the seller") + " (\"" + meant + "\")");
            }
            if (stalls == 0) said.Add("LOOK stallseller: at " + looked + " keepers looked at, none had a buyer to try it with, so nothing was proved");
            else if (!pressed) said.Add("LOOK stallseller: no shop's page was opened by the key (" + faced + " of " + stalls + " meant the seller)");
            k.clock.hour = wasHour; k.clock.running = wasRunning; crowd.SettleAll();
        }
    }
}
