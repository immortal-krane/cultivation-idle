import { describe, expect, it } from 'vitest';
import { cameraAt } from './controller';
import { inTheWay, TREE_BULK } from './clearView';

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

  it('never takes away a dead tree, which hides nothing', () => {
    expect(TREE_BULK.dead).toBeNull();
  });
});
