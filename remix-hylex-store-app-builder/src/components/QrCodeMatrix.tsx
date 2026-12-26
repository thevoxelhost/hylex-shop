import { useMemo } from 'react';
import QRCode from 'qrcode';

interface QrCodeMatrixProps {
  value: string;
  size?: number;
  label: string;
}

export function QrCodeMatrix({ value, size = 168, label }: QrCodeMatrixProps) {
  const modules = useMemo(() => {
    try {
      const qr = QRCode.create(value, { errorCorrectionLevel: 'M' });
      const count = qr.modules.size;
      const cells: { x: number; y: number }[] = [];
      for (let y = 0; y < count; y++) {
        for (let x = 0; x < count; x++) {
          if (qr.modules.get(x, y)) {
            cells.push({ x, y });
          }
        }
      }
      return { count, cells };
    } catch {
      return null;
    }
  }, [value]);

  if (!modules) {
    return (
      <div
        style={{ width: size, height: size }}
        className="flex items-center justify-center rounded-xl border border-[#E5E4DF] bg-[#F0EFEA] p-4 text-center text-xs text-[#5E5E58]"
      >
        QR unavailable
      </div>
    );
  }

  const quietZone = 2;
  const viewSize = modules.count + quietZone * 2;

  return (
    <div className="inline-flex flex-col items-center rounded-xl border border-[#E5E4DF] bg-white p-3">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${viewSize} ${viewSize}`}
        role="img"
        aria-label={label}
        shapeRendering="crispEdges"
      >
        <rect width={viewSize} height={viewSize} fill="#FFFFFF" />
        {modules.cells.map((cell) => (
          <rect
            key={`${cell.x}-${cell.y}`}
            x={cell.x + quietZone}
            y={cell.y + quietZone}
            width={1}
            height={1}
            fill="#121211"
          />
        ))}
      </svg>
    </div>
  );
}
