/**
 * One generated icon, with the emoji it replaces as the fallback.
 *
 * The art is optional by design: if `npm run art` has not run, or a file is missing, the game
 * still renders exactly as it did before rather than showing a broken image. The icon is always
 * accompanied by its name in the interface, so it is decorative and carries an empty alt.
 */
export function GameIcon({
  src,
  fallback,
  size = 20,
}: {
  src: string | undefined;
  fallback: string;
  size?: number;
}) {
  if (!src) return <>{fallback}</>;
  return <img src={src} alt="" width={size} height={size} className="game-icon" loading="lazy" decoding="async" />;
}
