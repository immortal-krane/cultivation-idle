// A named place in the walk: a door, the inside of a venue, a keeper with an errand, an arrival.
// Spot ids are what the save's Steam record names (steamPlace.ts: `spot`), so they never change once
// shipped; a renamed spot keeps its old id in `aliases`.
using UnityEngine;

namespace AscendantDao.Game
{
    public enum SpotKind { Arrival, Door, Inside, Keeper, Landmark, Look }

    public sealed class Spot : MonoBehaviour
    {
        public string id;
        public string title;
        public SpotKind kind;
        /// <summary>The map region the spot stands in (shared/content/ids.json regions).</summary>
        public string regionId = "azureFoothills";
        /// <summary>A door: the spot it leads to.</summary>
        public string leadsTo;
        /// <summary>A keeper: the commission offered (data/commissions.ts).</summary>
        public string commission;
        /// <summary>Can be travelled to from the map once found.</summary>
        public bool fastTravel;
        /// <summary>Stand within this many metres to use it.</summary>
        public float reach = 2.6f;
        /// <summary>Which way you face on arriving here, degrees.</summary>
        public float facing;
        /// <summary>Only in the Steam edition, and a proposal until the owner approves it.</summary>
        public bool steamOnly;
        public string[] aliases = new string[0];

        public string Verb
        {
            get
            {
                switch (kind)
                {
                    case SpotKind.Door: return leadsTo != null && leadsTo.EndsWith(":inside") ? "Enter " + title : "Go out to the street";
                    case SpotKind.Keeper: return "Talk to " + title;
                    // Something to look over where you stand (the cave abode's rooms): the title is the whole prompt.
                    case SpotKind.Look: return title;
                    default: return null;
                }
            }
        }

        void OnDrawGizmos()
        {
            Gizmos.color = kind == SpotKind.Door ? Color.yellow : kind == SpotKind.Keeper ? Color.cyan : Color.green;
            Gizmos.DrawWireSphere(transform.position, reach);
        }
    }
}
