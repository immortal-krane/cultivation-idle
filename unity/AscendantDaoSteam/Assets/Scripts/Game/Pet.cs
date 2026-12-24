// One's own animal, at one's heels (Own.cs says which, if any). It has the body the wild ones have, made small enough to walk beside
// somebody, and goes as the beast of the first streets did (Companion.cs). It does nothing in a fight, stops nobody, and is not there where
// it could not be: under the ground, in a house, on the water or in the air.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class Pet : MonoBehaviour
    {
        public SaveKeeper keeper; const float Tallest = 1.5f, Longest = 2.6f;
        string of = ""; ResourceRequest coming; Beast body; bool missing;

        void OnDestroy() { Gone(); }
        void Gone() { if (body != null) Destroy(body.gameObject); body = null; coming = null; missing = false; }

        void Update()
        {
            var rig = keeper.rig; if (rig == null) return; var w = rig.walker; if (of != Own.Beast) { Gone(); of = Own.Beast; }
            if (of.Length == 0 || missing) return;
            bool here = keeper.Living && !rig.Holding && !Ferry.Sailing && !w.Flying && Underground.Now == null && Doorway.Hall == null;
            if (body != null) { if (body.gameObject.activeSelf != here) { if (here) body.transform.position = w.transform.position - w.transform.forward * 2.5f; body.gameObject.SetActive(here); } return; }
            if (!here) return; if (coming == null) coming = Resources.LoadAsync<GameObject>("Monsters/" + of); if (!coming.isDone) return;
            var made = coming.asset as GameObject; if (made == null || made.GetComponent<Beast>() == null) { missing = true; Debug.Log("[Pet] no body for " + of); return; }
            var go = Instantiate(made, w.transform.position - w.transform.forward * 2.5f, w.transform.rotation); go.name = made.name; body = go.GetComponent<Beast>();
            foreach (var c in go.GetComponentsInChildren<Collider>()) c.enabled = false; // it stops nobody, and is no ground to stand on
            float s = Mathf.Min(1f, Tallest / Mathf.Max(0.1f, body.tall), Longest / Mathf.Max(0.1f, body.deep)); go.transform.localScale *= s;
            var follows = go.AddComponent<Companion>(); follows.owner = w.transform; follows.beast = body; follows.offset = new Vector3(1f + body.half * s, 0f, -0.9f - body.deep * 0.3f * s);
        }
    }
}
