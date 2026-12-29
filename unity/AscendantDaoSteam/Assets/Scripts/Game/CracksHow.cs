// How split the dry ground is, land by land (Shaders/Cracks.hlsl): Ember alone. It comes and goes over some seconds at a border. Looks only; -nopaint cracks leaves it out.
using UnityEngine;

namespace AscendantDao.Game
{
    public sealed class CracksHow : MonoBehaviour
    {
        static readonly int Id = Shader.PropertyToID("_NearCracks");
        string land; float to, now; bool sent;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() { if (Application.isBatchMode || !Paint.On("cracks")) return; var go = new GameObject("Cracks"); DontDestroyOnLoad(go); go.AddComponent<CracksHow>(); }

        void Update()
        {
            if (land != TileStreamer.HereId) { bool first = land == null; land = TileStreamer.HereId; to = land == "emberWastes" ? 1f : 0f; if (first) now = to; sent = false; }
            if (sent) return; now = Mathf.MoveTowards(now, to, Time.deltaTime * 0.2f); sent = now == to; Shader.SetGlobalVector(Id, new Vector4(now, 0f, 0f, 0f));
        }

        void OnDestroy() { Shader.SetGlobalVector(Id, Vector4.zero); }
    }
}
