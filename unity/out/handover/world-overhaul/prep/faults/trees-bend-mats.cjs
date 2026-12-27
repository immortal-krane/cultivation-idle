// Writes trees-bend.patch's figures into the plant materials, however Unity has written those files since: height, bend and foot of each tree.
// For when a land build has changed them and the patch's own .mat parts no longer fit. Unity closed, or refresh it after.
//   git apply --exclude='*.mat' <trees-bend.patch>   then   node trees-bend-mats.cjs [folder of the materials]
const fs = require('fs'), path = require('path'), dir = process.argv[2] || path.resolve(__dirname, '../../../../../AscendantDaoSteam/Assets/World/Materials/Plants');
const at = /(- _DetailAlbedoMap:\r?\n\s+m_Texture: .*\r?\n\s+m_Scale: )\{.*\}(\r?\n\s+m_Offset: )\{.*\}/;
const table = {
 "bamboo .mat": [
  "{x: 1, y: 1}",
  "{x: 0.07, y: -0.5}"
 ],
 "banyan .mat": [
  "{x: 1, y: 1}",
  "{x: 0.012, y: -0.5}"
 ],
 "blossom Bark_TwistedTree.mat": [
  "{x: 16.7255, y: 1}",
  "{x: 0.022, y: -0.2015}"
 ],
 "blossom Leaves_TwistedTree.mat": [
  "{x: 16.7255, y: 1}",
  "{x: 0.022, y: -0.2015}"
 ],
 "datePalm datePalm_paint.mat": [
  "{x: 9.6836, y: 1}",
  "{x: 0.04, y: -0.5056}"
 ],
 "deadTree .mat": [
  "{x: 0.9984, y: 1}",
  "{x: 0.012, y: -0.5}"
 ],
 "fanPalm fanPalm_paint.mat": [
  "{x: 7.411, y: 1}",
  "{x: 0.045, y: -0.5189}"
 ],
 "greenPine Bark_NormalTree.mat": [
  "{x: 7.3762, y: 1}",
  "{x: 0.03, y: -0.2351}"
 ],
 "greenPine Leaves_Pine.mat": [
  "{x: 7.3762, y: 1}",
  "{x: 0.03, y: -0.2351}"
 ],
 "greenPineDark Bark_NormalTree.mat": [
  "{x: 10.2364, y: 1}",
  "{x: 0.03, y: -0.2351}"
 ],
 "greenPineDark Leaves_Pine.mat": [
  "{x: 10.2364, y: 1}",
  "{x: 0.03, y: -0.2351}"
 ],
 "greenPineTall Bark_NormalTree.mat": [
  "{x: 10.2364, y: 1}",
  "{x: 0.03, y: -0.2351}"
 ],
 "greenPineTall Leaves_Pine.mat": [
  "{x: 10.2364, y: 1}",
  "{x: 0.03, y: -0.2351}"
 ],
 "huangshanPine .mat": [
  "{x: 0.9992, y: 1}",
  "{x: 0.022, y: -0.5}"
 ],
 "jungleGiant jungleGiant_paint.mat": [
  "{x: 22.5563, y: 1}",
  "{x: 0.008, y: -1.02}"
 ],
 "plumBlossom .mat": [
  "{x: 1, y: 1}",
  "{x: 0.022, y: -0.5}"
 ],
 "redTwisted Bark_TwistedTree.mat": [
  "{x: 16.7255, y: 1}",
  "{x: 0.022, y: -0.2015}"
 ],
 "redTwisted Leaves_TwistedTree.mat": [
  "{x: 16.7255, y: 1}",
  "{x: 0.022, y: -0.2015}"
 ],
 "reedClump Material_0.mat": [
  "{x: 1.6, y: 1}",
  "{x: 0.1, y: 0}"
 ],
 "roundLeaf Bark_NormalTree.mat": [
  "{x: 7.2648, y: 1}",
  "{x: 0.028, y: -0.2428}"
 ],
 "roundLeaf Leaves_NormalTree.mat": [
  "{x: 7.2648, y: 1}",
  "{x: 0.028, y: -0.2428}"
 ],
 "roundLeafTall Bark_NormalTree.mat": [
  "{x: 9.4252, y: 1}",
  "{x: 0.028, y: -0.2428}"
 ],
 "roundLeafTall Leaves_NormalTree.mat": [
  "{x: 9.4252, y: 1}",
  "{x: 0.028, y: -0.2428}"
 ],
 "seaPalm seaPalm_paint.mat": [
  "{x: 9.9903, y: 1}",
  "{x: 0.045, y: -0.5336}"
 ],
 "tallPine .mat": [
  "{x: 0.9998, y: 1}",
  "{x: 0.022, y: -0.5}"
 ],
 "twisted Bark_TwistedTree.mat": [
  "{x: 16.7255, y: 1}",
  "{x: 0.022, y: -0.2015}"
 ],
 "twisted Leaves_TwistedTree.mat": [
  "{x: 16.7255, y: 1}",
  "{x: 0.022, y: -0.2015}"
 ],
 "twistedTall Bark_TwistedTree.mat": [
  "{x: 18.7382, y: 1}",
  "{x: 0.022, y: -0.2015}"
 ],
 "twistedTall Leaves_TwistedTree.mat": [
  "{x: 18.7382, y: 1}",
  "{x: 0.022, y: -0.2015}"
 ],
 "willow .mat": [
  "{x: 8.7155, y: 1}",
  "{x: 0.025, y: -0.6199}"
 ],
 "willow willow_paint.mat": [
  "{x: 8.7155, y: 1}",
  "{x: 0.025, y: -0.6199}"
 ],
 "wisteriaBloom Bark_TwistedTree.mat": [
  "{x: 16.7255, y: 1}",
  "{x: 0.022, y: -0.2015}"
 ],
 "wisteriaBloom Leaves_TwistedTree.mat": [
  "{x: 16.7255, y: 1}",
  "{x: 0.022, y: -0.2015}"
 ]
};
let bad = 0, set = 0;
for (const [name, [scale, offset]] of Object.entries(table)) {
  const f = path.join(dir, name), was = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  if (!at.test(was)) { console.log('FAIL ' + name + (was ? ': no _DetailAlbedoMap in it' : ' is not there')); bad++; continue; }
  const now = was.replace(at, (m, a, b) => a + scale + b + offset); if (now !== was) { fs.writeFileSync(f, now); set++; }
}
console.log((bad ? 'FAIL ' : 'PASS ') + Object.keys(table).length + ' materials, ' + set + ' changed, ' + bad + ' wrong'); process.exit(bad ? 1 : 0);
