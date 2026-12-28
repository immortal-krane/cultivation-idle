// How muddy the banks of still water are, land by land (Shaders/Mud.hlsl): the two fens wholly, the jungle and the southern wilds behind
// their coasts, Willowmere a little. It comes and goes over some seconds at a border. Looks only.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class MudHow : MonoBehaviour
    {
        static readonly int Id = Shader.PropertyToID("_NearMud");
        string land; Vector2 to, now; bool sent;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || !Paint.On("mud")) return; var go = new GameObject("Mud"); DontDestroyOnLoad(go); go.AddComponent<MudHow>(); }

        /// <summary>x by water that stands above the sea, y by water at the sea's own height: there a land with a real coast has sand.</summary>
        static Vector2 Of(string id)
        {
            switch (id)
            {
                case "blackwindMarsh": case "ghostlightFens": return new Vector2(1f, 1f);
                case "venomJungle": return new Vector2(0.8f, 0f);
                case "southernWilds": return new Vector2(0.6f, 0f);
                case "willowmere": return new Vector2(0.45f, 0f);
                default: return Vector2.zero;
            }
        }

        void Update()
        {
            if (land != TileStreamer.HereId) { bool first = land == null; land = TileStreamer.HereId; to = Of(land); if (first) now = to; sent = false; }
            if (sent) return; now = Vector2.MoveTowards(now, to, Time.deltaTime * 0.2f); sent = now == to; Shader.SetGlobalVector(Id, now);
        }

        void OnDestroy() { Shader.SetGlobalVector(Id, Vector4.zero); }
    }
}
