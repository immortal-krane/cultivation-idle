import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';

/**
 * three's edge smoothing, worded so the graphics card has nothing to warn about (e2e/look.spec.ts counts
 * a warning as a fault). It is told outright which size of the picture to read, which it cannot work out
 * for itself inside a loop; and a point with no edge at it goes round the work rather than leaving in
 * the middle of it. What it draws is the same.
 */
export const smoothShader = FXAAShader.fragmentShader
  .replace('texture( tex2D, uv )', 'textureLod( tex2D, uv, 0.0 )')
  .replace(/if \( ShouldSkipPixel\( luminance \) \) \{\s*return Sample\( tex2D, uv \);\s*\}/, 'if ( ! ShouldSkipPixel( luminance ) ) {')
  .replace(/uv\.x \+= edge\.pixelStep \* finalBlend;\s*\}/, '$& }');
