import { spread } from "../labels";
import { count, money } from "../numbers";

export interface Layer {
  key: string;
  label: string;
  amount: number;
  color: string;
}

interface Props {
  /** Parts of the price from the bottom of the jar to the top. */
  layers: Layer[];
  price: number;
  /** Price at the top of the glass. */
  max: number;
  step: number;
  /** Height on the page in pixels; the drawing itself is 360 high. */
  height: number;
}

const DRAWN = 360;
/** Glass and lines; the numbers beside it are added below, in page pixels. */
const GLASS_WIDTH = 182;
const NUMBERS = 58;
const FLOOR = 346;
const BRIM = 80;
const LABEL_GAP = 25;

const GLASS =
  "M50,30 V38 C50,50 28,52 28,74 V326 a24,24 0 0 0 24,24 H150 a24,24 0 0 0 24,-24 V74 C174,52 152,50 152,38 V30 Z";
const INSIDE =
  "M54,32 V39 C54,54 32,56 32,75 V325 a21,21 0 0 0 21,21 H149 a21,21 0 0 0 21,-21 V75 C170,56 148,54 148,39 V32 Z";

/** The top edge of each layer is a little uneven, the way ground spice settles. */
const EDGES = [
  "M24,1 C50,-4 74,4 101,0 S152,-4 178,2 V420 H24 Z",
  "M24,-1 C46,4 78,-3 104,2 S156,1 178,-2 V420 H24 Z",
  "M24,2 C56,-2 82,3 110,-1 S150,3 178,0 V420 H24 Z",
];

export function Jar({ layers, price, max, step, height }: Props) {
  const zoom = height / DRAWN;
  const width = GLASS_WIDTH + NUMBERS / zoom;
  const y = (amount: number) => FLOOR - (Math.min(amount, max) / max) * (FLOOR - BRIM);

  let sum = 0;
  const stacked = layers
    .filter((layer) => layer.amount >= 0.005)
    .map((layer) => {
      const from = sum;
      sum += layer.amount;
      return { ...layer, top: y(sum), middle: y((from + sum) / 2) };
    })
    .reverse();

  const loss = sum - price;
  const short = loss >= 0.005;
  const line = y(price);

  const labels = [
    ...(short ? [{ key: "loss", label: "الخسارة", amount: loss, middle: (y(sum) + line) / 2 }] : []),
    ...stacked,
  ];
  const gap = LABEL_GAP / zoom;
  const places = spread(
    labels.map((label) => label.middle),
    gap,
    gap / 2,
    DRAWN - gap / 2,
  );

  const marks = Array.from({ length: Math.floor(max / step) + 1 }, (_, index) => index * step);

  return (
    <div className="flex justify-center" dir="ltr">
      <ul className="relative w-32 shrink-0" style={{ height }} dir="rtl">
        {labels.map((label, index) => (
          <li
            key={label.key}
            className={`settle absolute inset-x-0 top-0 flex justify-between gap-2 ps-1 text-sm leading-5 ${
              label.key === "loss" ? "font-semibold" : ""
            }`}
            style={{ transform: `translateY(${places[index]! * zoom - 10}px)` }}
          >
            <span>{label.label}</span>
            <span className="font-semibold tabular-nums">{money(label.amount)}</span>
          </li>
        ))}
      </ul>

      <svg viewBox={`0 0 ${width} ${DRAWN}`} width={width * zoom} height={height} aria-hidden="true" className="shrink-0">
        <defs>
          <clipPath id="inside">
            <path d={INSIDE} />
          </clipPath>
          <pattern id="grain" width="13" height="11" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="3" r="0.9" fill="#fff" opacity="0.28" />
            <circle cx="8" cy="8" r="0.8" fill="#000" opacity="0.16" />
            <circle cx="11" cy="2" r="0.7" fill="#000" opacity="0.12" />
            <circle cx="5" cy="9.5" r="0.6" fill="#fff" opacity="0.2" />
          </pattern>
          <pattern id="missing" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="10" height="10" fill="#b3211a" />
            <rect width="4" height="10" fill="#fff" />
          </pattern>
        </defs>

        <path d={GLASS} fill="#fff" opacity="0.14" />

        <g clipPath="url(#inside)">
          {stacked.map((layer, index) => (
            <path
              key={layer.key}
              d={EDGES[index % EDGES.length]}
              fill={layer.color}
              className="settle"
              style={{ transform: `translateY(${layer.top}px)` }}
            />
          ))}
          <rect x="24" width="154" height="420" fill="url(#grain)" className="settle" style={{ transform: `translateY(${y(sum) + 3}px)` }} />
          {short && <rect x="24" y={y(sum)} width="154" height={Math.max(line - y(sum), 3)} fill="url(#missing)" opacity="0.9" />}
        </g>

        <path d={GLASS} fill="none" stroke="#fff" strokeWidth="2.5" />
        <path d="M43,92 V300" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.35" />

        <rect x="42" y="6" width="118" height="24" rx="5" fill="#e3dfe0" />
        <path d="M50,8 V28 M58,8 V28 M66,8 V28 M74,8 V28 M82,8 V28 M90,8 V28 M98,8 V28 M106,8 V28 M114,8 V28 M122,8 V28 M130,8 V28 M138,8 V28 M146,8 V28 M154,8 V28" stroke="#571329" opacity="0.18" />

        {marks.map((mark) => (
          <g key={mark} style={{ transform: `translateY(${y(mark)}px)` }}>
            <path d="M160,0 H172" stroke="#fff" strokeWidth="1.5" opacity="0.8" />
            {Math.abs(y(mark) - line) * zoom > 15 && (
              <text x="182" y="4.5" fill="#fff" opacity="0.8" fontSize={12 / zoom}>
                {count(mark)}
              </text>
            )}
          </g>
        ))}

        {labels.map((label, index) => (
          <path
            key={label.key}
            d={`M3,${places[index]!} H9 L22,${label.middle} H37`}
            fill="none"
            stroke="#fff"
            strokeWidth="1.2"
            opacity="0.75"
          />
        ))}

        <g className="settle" style={{ transform: `translateY(${line}px)` }}>
          <path d="M28,0 H176" stroke="#fff" strokeWidth="2.5" />
          <path d="M174,0 L183,-6 V6 Z" fill="#fff" />
          <text x="187" y="5.5" fill="#fff" fontWeight="600" fontSize={15 / zoom}>
            {money(price)}
          </text>
        </g>
      </svg>
    </div>
  );
}
