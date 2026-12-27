import { useEffect, useRef } from "react";
import { emptyIngredient } from "../meals";
import { money } from "../numbers";
import { type Ingredient, ingredientCost, smallUnit, type Unit } from "../pricing";
import { SMALL_UNITS, UNITS } from "../words";
import { NumberField } from "./NumberField";

interface Props {
  items: Ingredient[];
  onChange: (items: Ingredient[]) => void;
}

const COLUMNS = "@2xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.35fr)_minmax(0,1.15fr)_minmax(0,0.8fr)_4rem_2.75rem]";

export function Ingredients({ items, onChange }: Props) {
  const list = useRef<HTMLUListElement>(null);
  const added = useRef(false);

  // A new row is there to be filled in, so the cursor goes straight to its name.
  useEffect(() => {
    if (!added.current) return;
    added.current = false;
    list.current?.querySelector<HTMLInputElement>("li:last-child input")?.focus();
  }, [items.length]);

  const edit = (id: string, change: Partial<Ingredient>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...change } : item)));

  const add = () => {
    added.current = true;
    onChange([...items, emptyIngredient()]);
  };

  return (
    // The rows turn into a table by the width of this block, not of the window: the price panel stands beside it.
    <div className="@container">
      <div className={`hidden gap-2 pb-2 text-sm text-soft @2xl:grid ${COLUMNS}`} aria-hidden="true">
        <span>المكوّن</span>
        <span>ثمن الشراء</span>
        <span>الكمية المشتراة</span>
        <span>المستعمل</span>
        <span>الهدر</span>
        <span>التكلفة</span>
      </div>

      <ul ref={list} className="space-y-6 @2xl:space-y-2">
        {items.map((item, index) => {
          const name = item.name || `المكوّن ${index + 1}`;
          return (
            <li key={item.id} className={`grid grid-cols-2 gap-x-3 gap-y-3 @2xl:items-start @2xl:gap-2 ${COLUMNS}`}>
              <div className="col-span-2 flex items-end gap-2 @2xl:col-span-1 @2xl:block">
                <label className="block min-w-0 grow">
                  <span className="mb-1 block text-sm text-soft @2xl:sr-only">المكوّن</span>
                  <span className="field">
                    <input
                      className="w-full"
                      value={item.name}
                      placeholder="مثل: دجاج"
                      onChange={(event) => edit(item.id, { name: event.target.value })}
                    />
                  </span>
                </label>
                <p className="flex h-11 shrink-0 items-center font-semibold tabular-nums @2xl:hidden">
                  {money(ingredientCost(item))} ريال
                </p>
                <RemoveButton className="@2xl:hidden" name={name} onClick={() => onChange(items.filter((other) => other !== item))} />
              </div>

              <NumberField
                hideLabel
                label="ثمن الشراء"
                describe={`ثمن الشراء: ${name}`}
                unit="ريال"
                value={item.packPrice}
                onChange={(packPrice) => edit(item.id, { packPrice })}
              />
              <NumberField
                hideLabel
                label="الكمية المشتراة"
                describe={`الكمية المشتراة: ${name}`}
                value={item.packSize}
                onChange={(packSize) => edit(item.id, { packSize })}
                unit={
                  <select
                    aria-label={`وحدة الشراء: ${name}`}
                    className="shrink-0 border-s border-line text-sm text-soft"
                    value={item.unit}
                    onChange={(event) => edit(item.id, { unit: event.target.value as Unit })}
                  >
                    {Object.entries(UNITS).map(([unit, word]) => (
                      <option key={unit} value={unit}>
                        {word}
                      </option>
                    ))}
                  </select>
                }
              />
              <NumberField
                hideLabel
                label="المستعمل في الوصفة"
                describe={`المستعمل في الوصفة: ${name}`}
                unit={SMALL_UNITS[smallUnit(item.unit)]}
                value={item.used}
                onChange={(used) => edit(item.id, { used })}
              />
              <NumberField
                hideLabel
                label="الهدر"
                describe={`الهدر بالمئة: ${name}`}
                unit="%"
                max={99}
                value={item.waste}
                onChange={(waste) => edit(item.id, { waste })}
              />

              <p className="hidden h-11 items-center font-semibold tabular-nums @2xl:flex">{money(ingredientCost(item))}</p>
              <RemoveButton className="hidden @2xl:flex" name={name} onClick={() => onChange(items.filter((other) => other !== item))} />
            </li>
          );
        })}
      </ul>

      <button type="button" className="button mt-4 border border-sumac text-sumac hover:bg-sumac hover:text-white" onClick={add}>
        أضف مكوّناً
      </button>
    </div>
  );
}

function RemoveButton({ name, onClick, className }: { name: string; onClick: () => void; className: string }) {
  return (
    <button
      type="button"
      aria-label={`احذف ${name}`}
      onClick={onClick}
      className={`flex size-11 shrink-0 items-center justify-center rounded-lg text-soft hover:bg-loss/10 hover:text-loss ${className}`}
    >
      <svg viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d="M5 5l10 10M15 5L5 15" />
      </svg>
    </button>
  );
}
