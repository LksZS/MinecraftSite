export default function WebGLFallback({ label }: { label?: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-obsidian-soft px-6">
      <div className="max-w-[360px] text-center">
        <div className="mx-auto mb-6 grid w-16 grid-cols-2 gap-1" aria-hidden>
          <span className="aspect-square bg-grass/60" />
          <span className="aspect-square bg-diamond/50" />
          <span className="aspect-square bg-sand/40" />
          <span className="aspect-square bg-lava/40" />
        </div>
        <p className="font-display text-sm text-bone">{label ?? "3D scene unavailable"}</p>
        <p className="mt-3 font-body text-xs leading-relaxed text-white/45">
          Your browser or device does not expose WebGL. The rest of the experience — the Block Lab
          layout, bestiary notes and crafting recipes — remains fully available.
        </p>
      </div>
    </div>
  );
}
