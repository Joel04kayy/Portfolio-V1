// Soft colour blobs behind the glass, like an iOS wallpaper. Each one
// drifts, slowly circles an off-centre point and breathes in and out, all
// on different timings so the pattern never visibly repeats. Everything is
// CSS transforms, so it runs on the GPU and costs almost nothing.
export default function GradientBackground() {
  return (
    <div className="wallpaper" aria-hidden="true">
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
      <div className="blob blob-4" />
    </div>
  );
}
