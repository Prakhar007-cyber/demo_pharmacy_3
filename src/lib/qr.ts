import QRCode from "qrcode";

/** Level Q (25% recovery) with the full quiet zone of 4 modules, drawn as one sharp path. */
export function qrSvg(url: string): { size: number; path: string } {
  const { modules } = QRCode.create(url, { errorCorrectionLevel: "Q" });
  const quiet = 4;
  let path = "";
  for (let y = 0; y < modules.size; y++)
    for (let x = 0; x < modules.size; x++) if (modules.get(y, x)) path += `M${x + quiet} ${y + quiet}h1v1h-1z`;
  return { size: modules.size + quiet * 2, path };
}
