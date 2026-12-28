import { qrSvg } from "@/lib/qr";

export function Qr({ url, label }: { url: string; label: string }) {
  const { size, path } = qrSvg(url);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}
