export function Film() {
  return (
    <video
      controls
      playsInline
      preload="none"
      poster="/marketing-ops.jpg"
      aria-label="Marketing Ops, step by step"
      className="aspect-video w-full rounded-3xl bg-ink"
    >
      <source src="/marketing-ops.mp4" type="video/mp4" />
    </video>
  );
}
