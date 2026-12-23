using UnityEngine;
using UnityEngine.Experimental.Rendering;
using UnityEngine.Rendering;
using UnityEngine.Rendering.RenderGraphModule;
using UnityEngine.Rendering.Universal;

namespace AscendantDao.Game
{
    /// <summary>
    /// The ink lines over the solid world (Shaders/Ink.shader, "Lines"), kept off the folds of bare ground.
    /// The ground marks itself in the stencil as it is drawn (GroundTerrain.shader). Here that mark is laid out as a small
    /// picture the ink can look at all round a point, so that a wall or a foot on the ground keeps its whole line.
    /// _GroundInk in Settings/Ink.mat is the one number: 1, and the picture is not made and the ink is as it was.
    /// </summary>
    public class InkLines : ScriptableRendererFeature
    {
        public Material material;

        /// <summary>Started with -groundink the game draws the ink as it was: for measuring, and for pictures before and after from one pack.</summary>
        static bool AsBefore;

        const int LinesPass = 1, GroundPass = 2, FarPass = 3;
        static readonly int GroundInk = Shader.PropertyToID("_GroundInk"), GroundMask = Shader.PropertyToID("_GroundMask"), ScaleBias = Shader.PropertyToID("_BlitScaleBias");

        Lines pass;

        public override void Create()
        {
            AsBefore = Route.Flag("-groundink");
            pass = new Lines { renderPassEvent = RenderPassEvent.BeforeRenderingTransparents };
        }

        public override void AddRenderPasses(ScriptableRenderer renderer, ref RenderingData renderingData)
        {
            var kind = renderingData.cameraData.cameraType; var target = renderingData.cameraData.targetTexture;
            if (material == null || kind == CameraType.Preview || kind == CameraType.Reflection || target != null && target.format == RenderTextureFormat.Depth) return;
            pass.material = material; pass.ConfigureInput(ScriptableRenderPassInput.Depth);
            renderer.EnqueuePass(pass);
        }

        class Lines : ScriptableRenderPass
        {
            public Material material;
            readonly MaterialPropertyBlock block = new MaterialPropertyBlock();

            class Data { public Material material; public MaterialPropertyBlock block; public TextureHandle mask; }

            public Lines() { profilingSampler = new ProfilingSampler("Ink lines"); }

            public override void RecordRenderGraph(RenderGraph graph, ContextContainer frame)
            {
                var seen = frame.Get<UniversalResourceData>();
                var mask = TextureHandle.nullHandle;
                if (!AsBefore && material.GetFloat(GroundInk) < 0.999f && !seen.isActiveTargetBackBuffer)
                {
                    // As many samples a pixel as the picture has, as it shares the picture's stencil.
                    var size = graph.GetTextureDesc(seen.activeColorTexture);
                    size.name = "_GroundMask"; size.format = GraphicsFormat.R8_UNorm; size.bindTextureMS = false; size.clearBuffer = true; size.clearColor = Color.clear;
                    mask = graph.CreateTexture(size);
                    using (var b = graph.AddRasterRenderPass<Data>("Ink: where the ground is", out var data))
                    {
                        data.material = material;
                        b.SetRenderAttachment(mask, 0, AccessFlags.Write);
                        b.SetRenderAttachmentDepth(seen.activeDepthTexture, AccessFlags.Read);
                        b.SetRenderFunc(static (Data d, RasterGraphContext c) =>
                        {
                            c.cmd.DrawProcedural(Matrix4x4.identity, d.material, GroundPass, MeshTopology.Triangles, 3, 1);
                            c.cmd.DrawProcedural(Matrix4x4.identity, d.material, FarPass, MeshTopology.Triangles, 3, 1);
                        });
                    }
                }
                using (var b = graph.AddRasterRenderPass<Data>("Ink lines", out var data, profilingSampler))
                {
                    data.material = material; data.block = block; data.mask = mask;
                    b.UseTexture(seen.cameraDepthTexture);
                    if (mask.IsValid()) b.UseTexture(mask);
                    b.SetRenderAttachment(seen.activeColorTexture, 0, AccessFlags.Write);
                    b.SetRenderFunc(static (Data d, RasterGraphContext c) =>
                    {
                        d.block.Clear(); d.block.SetVector(ScaleBias, new Vector4(1, 1, 0, 0));
                        // Without the mask nothing counts as ground, and every line is drawn as before.
                        if (d.mask.IsValid()) { RTHandle m = d.mask; d.block.SetTexture(GroundMask, m); }
                        else d.block.SetTexture(GroundMask, Texture2D.blackTexture);
                        c.cmd.DrawProcedural(Matrix4x4.identity, d.material, LinesPass, MeshTopology.Triangles, 3, 1, d.block);
                    });
                }
            }
        }
    }
}
