import { Component, type ReactNode } from 'react';
import { isWebglRefusal, webglRefused } from './webgl';

/**
 * Around every 3D picture in the game. When the browser will not make one (webgl.ts says why), the
 * player gets `fallback` in its place and keeps the page they were on: the walk's own buttons, the
 * room's Leave, the galaxy's list. Without it the error went all the way up to the crash screen and
 * the whole game stopped for a picture.
 *
 * Only that one error is kept here. Anything else that breaks inside a scene is a real fault and
 * still goes up to the crash screen, where it can be read and reported.
 */
export class WebglGuard extends Component<{ fallback: ReactNode; onRefused?: () => void; children: ReactNode }, { error: unknown }> {
  state: { error: unknown } = { error: null };

  static getDerivedStateFromError(error: unknown): { error: unknown } {
    return { error };
  }

  componentDidCatch(error: unknown): void {
    if (!isWebglRefusal(error)) return;
    webglRefused();
    this.props.onRefused?.();
  }

  render() {
    const { error } = this.state;
    if (error === null) return this.props.children;
    if (!isWebglRefusal(error)) throw error;
    return this.props.fallback;
  }
}

/** What stands where the walk, a room or a hall would have been drawn. */
export function NoWebgl() {
  return (
    <div className="walk-nowebgl" role="status">
      <p>
        This browser would not draw the 3D world. Restarting the browser, or turning on hardware acceleration in its settings, usually
        fixes it. Everything else in the game works as before.
      </p>
    </div>
  );
}
