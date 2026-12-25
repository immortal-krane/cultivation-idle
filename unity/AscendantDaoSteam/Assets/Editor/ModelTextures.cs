// How the models' pictures are imported (tools/sync-models.mjs writes them beside each .gltf): compressed
// for the build, and each marked for what its model uses it as, read from the model's own .gltf. A
// normal map is a normal map; metal, roughness and occlusion are data, not colour.
using System.Collections.Generic;
using System.IO;
using AscendantDao.Crossplay;
using UnityEditor;

namespace AscendantDao.EditorTools
{
    public sealed class ModelTextures : AssetPostprocessor
    {
        enum Use { Colour, Normal, Data }

        void OnPreprocessTexture()
        {
            if (!assetPath.StartsWith("Assets/Models/")) return;
            var t = (TextureImporter)assetImporter;
            var use = UseOf(assetPath);
            t.textureType = use == Use.Normal ? TextureImporterType.NormalMap : TextureImporterType.Default;
            t.sRGBTexture = use == Use.Colour;
            t.mipmapEnabled = true;
            // Full size for what fills the screen (the cultivator, beasts, buildings); half for what is
            // only ever seen small (furniture, townsfolk, trees and plants).
            bool small = assetPath.Contains("/furniture/") || assetPath.Contains("/buildings/cauldron") || assetPath.Contains("/townsfolk/") || assetPath.Contains("/people/") || assetPath.Contains("/trees/") || assetPath.Contains("/nature/") || assetPath.Contains("/monsters/") && !Monsters.Great(assetPath);
            t.maxTextureSize = AbodeHall.Little(assetPath) ? 512 : small ? 1024 : 2048;
            t.textureCompression = TextureImporterCompression.CompressedHQ; // BC7 on PC
            t.crunchedCompression = false;
            t.alphaSource = TextureImporterAlphaSource.FromInput;
        }

        static Use UseOf(string texturePath)
        {
            var dir = Path.GetDirectoryName(texturePath);
            var file = Path.GetFileName(texturePath);
            foreach (var gltf in Directory.GetFiles(dir, "*.gltf"))
            {
                JsonValue doc;
                try { doc = JsonValue.Parse(File.ReadAllText(gltf)); } catch { continue; }
                var images = doc["images"];
                if (images == null) continue;
                int image = -1;
                for (int i = 0; i < images.Items.Count; i++) if (images.Items[i]["uri"]?.AsString() == file) image = i;
                if (image < 0) continue;
                var textures = new HashSet<int>();
                var tx = doc["textures"];
                if (tx != null) for (int i = 0; i < tx.Items.Count; i++) if ((int)(tx.Items[i]["source"]?.AsNumber() ?? -1) == image) textures.Add(i);
                bool colour = false, normal = false, data = false;
                var mats = doc["materials"];
                if (mats != null)
                    foreach (var m in mats.Items)
                    {
                        if (Uses(m["normalTexture"], textures)) normal = true;
                        if (Uses(m["occlusionTexture"], textures)) data = true;
                        if (Uses(m["emissiveTexture"], textures)) colour = true;
                        var pbr = m["pbrMetallicRoughness"];
                        if (pbr != null)
                        {
                            if (Uses(pbr["baseColorTexture"], textures)) colour = true;
                            if (Uses(pbr["metallicRoughnessTexture"], textures)) data = true;
                        }
                    }
                if (colour) return Use.Colour;
                if (normal) return Use.Normal;
                if (data) return Use.Data;
            }
            return Use.Colour;
        }

        static bool Uses(JsonValue info, HashSet<int> textures)
        {
            var i = info?["index"]?.AsNumber();
            return i.HasValue && textures.Contains((int)i.Value);
        }
    }
}
