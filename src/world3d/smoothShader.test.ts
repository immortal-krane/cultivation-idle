import { describe, expect, it } from 'vitest';
import { smoothShader } from './smoothShader';

// The walk's smoothed edges (InkPass, 2026-12-22): three's own shader with three of its lines reworded.
// If a new three writes those lines differently the rewording would be lost in silence and the card's
// warnings would come back, which e2e/look.spec.ts counts as a drawing error.
describe('the smoothed edges', () => {
  it('keep their reworded lines, whatever version of three they come from', () => {
    expect(smoothShader).toContain('textureLod( tex2D, uv, 0.0 )');
    expect(smoothShader).not.toContain('texture( tex2D, uv )');
    expect(smoothShader).toContain('if ( ! ShouldSkipPixel( luminance ) ) {');
    const apply = smoothShader.slice(smoothShader.indexOf('vec4 ApplyFXAA'), smoothShader.indexOf('void main() {', smoothShader.indexOf('vec4 ApplyFXAA')));
    expect(apply.match(/return /g)).toHaveLength(1);
    expect(apply.match(/\{/g)).toHaveLength(apply.match(/\}/g)!.length);
  });
});
