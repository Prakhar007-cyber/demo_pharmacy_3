/** From Magic UI, reduced to the still version: one SVG pattern that fades out to the lower left. */
export function DotPattern({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" className="dot-pattern no-print pointer-events-none absolute inset-y-0 left-[calc(50%-50vw)] -z-10 h-full w-screen">
      <defs><pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" className="fill-mint" /></pattern></defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
