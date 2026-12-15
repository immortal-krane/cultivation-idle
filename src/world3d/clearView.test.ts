import { describe, expect, it } from 'vitest';
import { cameraAt } from './controller';
import { inTheWay, shapeOf, TREE_BULK } from './clearView';

/** A tree in the camera's way goes; one merely near the figure, or off to the side, stays. */
describe('trees out of the camera’s way', () => {
  const bulk = TREE_BULK.broadleaf!;
  const flat = () => 0;
  // The figure at the origin, the camera behind it to the south, as the walk puts it.
  const view = cameraAt({ x: 0, y: 0, z: 0 }, { yaw: 0, pitch: 0.35, distance: 10 }, flat);
  const cam = { x: view.x, y: view.y, z: view.z };
  // The trees fade on the line to the shoulders, as the walk checks it (WalkScene.tsx), not to where the camera aims.
  const look = { x: 0, y: 1.5, z: 0 };
  const tree = (x: number, z: number, scale = 1) => ({ x, y: 0, z, scale });

  it('takes away a crown the camera is inside', () => {
    // Put a crown's centre right where the camera is.
    expect(inTheWay({ x: cam.x, y: cam.y - bulk.crownY, z: cam.z, scale: 1 }, bulk, cam, look)).toBe(true);
  });

  it('takes away a tree standing between the camera and the figure', () => {
    expect(inTheWay(tree(0, cam.z / 2), bulk, cam, look)).toBe(true);
  });

  it('leaves a tree off to the side', () => {
    expect(inTheWay(tree(8, cam.z / 2), bulk, cam, look)).toBe(false);
  });

  it('leaves a tree beyond the figure, which the camera looks past', () => {
    expect(inTheWay(tree(0, 6), bulk, cam, look)).toBe(false);
  });

  it('leaves the tree the figure is standing beside', () => {
    expect(inTheWay(tree(1.2, 0.8), bulk, cam, look)).toBe(false);
  });

  it('scales with the tree: a sapling to the side of the line stays where a giant would not', () => {
    expect(inTheWay(tree(2.5, cam.z / 2, 0.7), bulk, cam, look)).toBe(false);
    expect(inTheWay(tree(2.5, cam.z / 2, 1.6), bulk, cam, look)).toBe(true);
  });

  describe('by a model\'s own shape', () => {
    // A willow: a thin trunk, and eight long strands hanging from 6 m to the knee, 2.5 m out.
    const strand = (a: number) => [Math.sin(a) * 2.5, 6, Math.cos(a) * 2.5, Math.sin(a + 0.3) * 2.5, 6, Math.cos(a + 0.3) * 2.5, Math.sin(a) * 2.5, 0.5, Math.cos(a) * 2.5];
    const willow = { crownY: 4.2, crownR: 1, trunkR: 0.4, shape: shapeOf([Array.from({ length: 8 }, (_, i) => strand((i * Math.PI) / 4)).flat()], 7) };

    it('takes away a willow whose hanging curtains are in the way, crown or no crown', () => {
      // Two metres beside the line: past its trunk and under its crown, through its strands.
      expect(inTheWay(tree(2, cam.z / 2), willow, cam, look)).toBe(true);
      expect(inTheWay(tree(2, cam.z / 2), { ...willow, shape: undefined }, cam, look)).toBe(false);
      expect(inTheWay(tree(4, cam.z / 2), willow, cam, look)).toBe(false);
    });

    it('turns with the tree: a crown thrown to one side is in the way on that side', () => {
      const leaning = { crownY: 4, crownR: 1, trunkR: 0.4, shape: shapeOf([[2, 0, -0.5, 3, 0, 0.5, 2.5, 6, 0]], 6) };
      const at = (turn: number) => inTheWay({ ...tree(-2.5, cam.z / 2), turn }, leaning, cam, look);
      expect(at(0)).toBe(true);
      expect(at(Math.PI)).toBe(false);
    });
  });

  it('never takes away a dead tree, which hides nothing', () => {
    expect(TREE_BULK.dead).toBeNull();
  });
});
