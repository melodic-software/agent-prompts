/** One small square for each place that is inside. */
export function Cluster({ hues }: { readonly hues: readonly string[] }) {
  return (
    <span className="cluster" aria-hidden="true">
      {hues.map((hue, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: false-positive: the places are fixed content and never move
        <span key={index} data-hue={hue} />
      ))}
    </span>
  );
}
