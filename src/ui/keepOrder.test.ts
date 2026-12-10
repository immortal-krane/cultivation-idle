import { describe, expect, it } from 'vitest';
import { keepOrder } from './keepOrder';

describe('keepOrder', () => {
  const id = (x: { id: string }) => x.id;
  it('holds the captured order however the list is re-sorted, and puts newcomers last', () => {
    const resorted = [{ id: 'c' }, { id: 'new' }, { id: 'a' }, { id: 'b' }];
    expect(keepOrder(resorted, ['a', 'b', 'c'], id).map(id)).toEqual(['a', 'b', 'c', 'new']);
  });
  it('drops nobody and tolerates someone no longer listed', () => {
    expect(keepOrder([{ id: 'b' }, { id: 'a' }], ['a', 'gone', 'b'], id).map(id)).toEqual(['a', 'b']);
  });
});
