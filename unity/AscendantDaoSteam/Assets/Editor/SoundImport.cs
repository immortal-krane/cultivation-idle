// How the recordings of Assets/Sounds come in: one channel, small, kept small in memory, and fetched without holding up the picture.
using UnityEditor;
using UnityEngine;

namespace AscendantDao.EditorTools
{
    public sealed class SoundImport : AssetPostprocessor
    {
        void OnPreprocessAudio()
        {
            if (!assetPath.StartsWith("Assets/Sounds/")) return;
            var a = (AudioImporter)assetImporter; a.forceToMono = true; a.loadInBackground = true;
            var s = a.defaultSampleSettings; s.compressionFormat = AudioCompressionFormat.Vorbis; s.quality = 0.5f; s.loadType = AudioClipLoadType.CompressedInMemory; s.sampleRateSetting = AudioSampleRateSetting.PreserveSampleRate; s.preloadAudioData = false; a.defaultSampleSettings = s;
        }
    }
}
