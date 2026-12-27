import { useId } from "react";
import { useMedia } from "../hooks";
import { scaleStep } from "../labels";
import type { Channel } from "../meals";
import { count, money } from "../numbers";
import { type MealCost, PRICE_STEP, type Split, splitPrice, type Terms } from "../pricing";
import { meals } from "../words";
import { Jar, type Layer } from "./Jar";

interface Props {
  cost: MealCost;
  /** Commission already set to zero for direct sales. */
  terms: Terms;
  channel: Channel;
  onChannel: (channel: Channel) => void;
  /** `null` when commission and profit leave nothing for the cost. */
  suggested: number | null;
  price: number;
  current: number;
  onPrice: (price: number | null) => void;
  mealsPerMonth: number;
  saveLabel: string;
  onSave: () => void;
  note: string;
}

const CHANNELS: Record<Channel, string> = { app: "تطبيق التوصيل", direct: "بيع مباشر" };

export function verdict(profit: number): string {
  if (profit >= 0.005) return `يبقى لك ${money(profit)} ريال من كل وجبة`;
  if (profit <= -0.005) return `تخسر ${money(-profit)} ريال في كل وجبة`;
  return "لا ربح ولا خسارة بهذا السعر";
}

export function Result(props: Props) {
  const { cost, terms, channel, onChannel, suggested, price, current, onPrice, mealsPerMonth } = props;
  const slider = useId();
  const small = useMedia("(max-width: 400px), (max-height: 760px)");
  const split = splitPrice(price, cost.total, terms);
  const isSuggested = price === suggested;

  return (
    <section aria-labelledby="price-title" className="bg-sumac px-4 py-6 text-white sm:px-8">
      <div className="mx-auto max-w-md">
        <ChannelSwitch channel={channel} onChannel={onChannel} />

        {cost.total <= 0 ? (
          <Empty title="أين السعر؟" text="اكتب أول مكوّن وثمنه، فيظهر السعر هنا." />
        ) : suggested === null ? (
          <Empty title="لا يوجد سعر مناسب" text="العمولة والربح معاً يأخذان السعر كله. خفّض إحدى النسبتين." />
        ) : (
          <>
            <h2 id="price-title" className="mt-5 text-lg font-medium">
              {isSuggested ? "السعر المقترح" : "السعر الذي تجربه"}
            </h2>
            <p className="font-display text-6xl leading-none font-bold tabular-nums">
              {money(price)} <span className="text-2xl font-medium">ريال</span>
            </p>
            <Verdict split={split} mealsPerMonth={mealsPerMonth} />

            <div className="mt-5">
              <Jar
                layers={layersOf(cost, split)}
                price={price}
                {...scaleOf(suggested, current)}
                height={small ? 270 : 360}
              />
            </div>

            <label htmlFor={slider} className="mt-5 block font-semibold">
              حرّك السعر وشاهد ما يبقى لك
            </label>
            <input
              id={slider}
              type="range"
              className="trial mt-1 w-full"
              min={0}
              max={scaleOf(suggested, current).max}
              step={PRICE_STEP}
              value={price}
              aria-valuetext={`${money(price)} ريال، ${verdict(split.profit)}`}
              onChange={(event) => onPrice(Number(event.target.value))}
            />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <PriceButton active={isSuggested} label="المقترح" price={suggested} onClick={() => onPrice(null)} />
              {current > 0 && (
                <PriceButton active={price === current} label="سعرك الحالي" price={current} onClick={() => onPrice(current)} />
              )}
            </div>

            <button type="button" onClick={props.onSave} className="button mt-4 w-full bg-turmeric text-ink hover:bg-white">
              {props.saveLabel}
            </button>
            <p className="mt-2 min-h-6 text-center text-sm" role="status">
              {props.note}
            </p>
          </>
        )}
      </div>
    </section>
  );
}

function ChannelSwitch({ channel, onChannel }: Pick<Props, "channel" | "onChannel">) {
  return (
    <fieldset>
      <legend className="sr-only">طريقة البيع</legend>
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-sumac-deep p-1">
        {(Object.keys(CHANNELS) as Channel[]).map((key) => (
          <label
            key={key}
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-lg px-2 text-center font-semibold has-checked:bg-white has-checked:text-sumac has-focus-visible:outline-3 has-focus-visible:outline-turmeric"
          >
            <input
              type="radio"
              name="channel"
              className="sr-only"
              checked={channel === key}
              onChange={() => onChannel(key)}
            />
            {CHANNELS[key]}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Verdict({ split, mealsPerMonth }: { split: Split; mealsPerMonth: number }) {
  const month = Math.round(split.profit * mealsPerMonth);
  return (
    <div className="mt-3" aria-live="polite">
      <p className={`inline-block rounded-lg bg-white px-3 py-1.5 font-semibold ${split.profit < 0 ? "text-loss" : "text-gain"}`}>
        {verdict(split.profit)}
      </p>
      {mealsPerMonth > 0 && month !== 0 && (
        <p className="mt-2 text-sm">
          لو بعت {meals(mealsPerMonth)} في الشهر بهذا السعر: {month > 0 ? "ربح" : "خسارة"} {count(Math.abs(month))} ريال
        </p>
      )}
    </div>
  );
}

function PriceButton({ active, label, price, onClick }: { active: boolean; label: string; price: number; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="button border border-white/60 text-sm hover:bg-white hover:text-sumac aria-pressed:bg-white aria-pressed:text-sumac"
    >
      {label} {money(price)}
    </button>
  );
}

function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="py-20 text-center">
      <h2 id="price-title" className="text-2xl font-bold">
        {title}
      </h2>
      <p className="mt-2">{text}</p>
    </div>
  );
}

function layersOf(cost: MealCost, split: Split): Layer[] {
  return [
    { key: "ingredients", label: "المقادير", amount: cost.ingredients, color: "var(--color-turmeric)" },
    { key: "packaging", label: "التغليف", amount: cost.packaging, color: "var(--color-cardamom)" },
    { key: "time", label: "الوقت", amount: cost.time, color: "var(--color-cinnamon)" },
    { key: "overhead", label: "المصاريف", amount: cost.overhead, color: "var(--color-pepper)" },
    { key: "commission", label: "العمولة", amount: split.commission, color: "var(--color-paprika)" },
    { key: "vat", label: "الضريبة", amount: split.vat, color: "var(--color-salt)" },
    { key: "profit", label: "الربح", amount: Math.max(split.profit, 0), color: "var(--color-parsley)" },
  ];
}

/** Head room above the dearer of the two prices, so the slider can go past both. */
function scaleOf(suggested: number, current: number): { max: number; step: number } {
  const step = scaleStep(Math.max(suggested, current) * 1.25);
  return { step, max: Math.ceil((Math.max(suggested, current) * 1.25) / step) * step };
}
