// -savecheck under -only <land>:<place>,...: down into the new places' own insides, past everything there is, and out, as CavernTour does with the mines and caves.
// The mines are named places of the map and these are not, so each is looked for where the ferry would set one down. An inside that only opens by what the player did
// has to be open on the account: until then its line is a FAIL that says so.
using System.Collections;
using System.Collections.Generic;
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed partial class CavernTour
    {
        IEnumerator Below(SaveKeeper k, string[] places, List<NamedPlace> into, List<string> said)
        {
            foreach (string name in places)
            {
                string id = name.Trim(), land = id.Split(':')[0]; var gate = System.Array.Find(k.places, q => q.region == land && q.id == SaveKeeper.Arrival); if (gate == null) { said.Add("FAIL " + id + ": no way into " + land); continue; }
                if (TileStreamer.HereId != land) yield return Put(k, gate.at, gate.facing); yield return Until(() => School.Here != null && School.Here.Land_ == land, 60f);
                var ways = School.WaysInto(id); if (ways == null) { said.Add("FAIL " + id + ": this land has no such place"); continue; }
                k.rig.Return(ways); yield return null; yield return Until(() => !k.rig.Holding, 90f); k.rig.walker.enabled = true; yield return new WaitForSeconds(2f);
                Underground u = null; yield return Until(() => { foreach (var o in Underground.All) if (o != null && o.place == id && !o.second) u = o; return u != null; }, 10f);
                if (u == null) { said.Add("FAIL " + id + ": it has no way down near where one is set down"); continue; }
                if (u.when.Length > 0 && School.Shows(u.place, u.when) <= 0) { said.Add("FAIL " + id + ": its way in is not open on this account (" + u.when + ")"); continue; }
                into.Add(new NamedPlace { id = id, title = u.title, region = land, at = k.rig.walker.transform.position, centre = u.transform.position, facing = k.rig.walker.transform.eulerAngles.y, underground = true });
            }
        }
    }
}
