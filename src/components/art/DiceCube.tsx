const PIP_LAYOUTS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[28, 28], [50, 50], [72, 72]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};

function DiceFace({ value, pipColor }: { value: number; pipColor: string }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
      {(PIP_LAYOUTS[value] ?? PIP_LAYOUTS[1]).map(([cx, cy], index) => (
        <circle key={index} cx={cx} cy={cy} r="10" fill={pipColor} />
      ))}
    </svg>
  );
}

export function DiceCube({
  value,
  rolling = false,
  pipColor = '#18231C',
}: {
  value: number;
  rolling?: boolean;
  pipColor?: string;
}) {
  const opposite = 7 - value;
  const remaining = [1, 2, 3, 4, 5, 6].filter(
    (faceValue) => faceValue !== value && faceValue !== opposite,
  );
  const [front = 1, right = 2] = remaining;
  const visibleFaces = [
    { side: 'front', value: front },
    { side: 'right', value: right },
    { side: 'top', value },
    { side: 'left', value: 7 - right },
    { side: 'bottom', value: opposite },
    { side: 'back', value: 7 - front },
  ];

  return (
    <span className="dice-cube-stage" aria-hidden="true">
      <span className={`dice-cube${rolling ? ' dice-cube-roll' : ''}`}>
        {visibleFaces.map(({ side, value: faceValue }) => (
          <span key={side} className={`dice-cube-face dice-cube-face-${side}`}>
            <DiceFace value={faceValue} pipColor={pipColor} />
          </span>
        ))}
      </span>
    </span>
  );
}
