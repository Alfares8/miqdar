import { FREE_MEALS, type Meal, termsFor } from "../meals";
import { money, percent } from "../numbers";
import { mealCost, splitPrice, VAT_RATE } from "../pricing";

interface Props {
  meals: Meal[];
  onOpen: (meal: Meal) => void;
  onRemove: (meal: Meal) => void;
  /** The meal removed last, which can still be brought back. */
  removed: Meal | null;
  onRestore: () => void;
  onNew: () => void;
}

export function Meals({ meals, onOpen, onRemove, removed, onRestore, onNew }: Props) {
  const rows = meals
    .map((meal) => {
      const cost = mealCost(meal.recipe).total;
      const { profit } = splitPrice(meal.price, cost, termsFor(meal.channel, meal.terms));
      const net = meal.price / (1 + (meal.terms.vat ? VAT_RATE : 0));
      return { meal, cost, profit, share: net > 0 ? profit / net : 0 };
    })
    .sort((a, b) => a.profit - b.profit);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-8 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">وجباتي</h1>
          <p className="mt-1 text-soft">
            الخطة المجانية: {Math.min(meals.length, FREE_MEALS)} من {FREE_MEALS} وجبات
          </p>
        </div>
        <button type="button" onClick={onNew} className="button bg-sumac text-white hover:bg-sumac-deep">
          وجبة جديدة
        </button>
      </div>

      <p className="mt-4 min-h-11" role="status">
        {removed && (
          <>
            حُذفت {removed.recipe.name || "الوجبة"}.
            <button type="button" onClick={onRestore} className="button px-3 text-sumac underline">
              تراجع
            </button>
          </>
        )}
      </p>

      {rows.length === 0 ? (
        <p className="mt-4 border-t border-line pt-10 text-lg">لم تحفظ أي وجبة بعد. احسب سعر وجبة ثم اضغط «احفظ الوجبة».</p>
      ) : (
        <>
          <p className="mt-2 text-sm text-soft">الوجبة الأقل ربحاً في الأعلى.</p>
          <ul className="mt-2 border-t border-line">
            {rows.map(({ meal, cost, profit, share }) => (
              <li key={meal.mealId} className="grid grid-cols-3 items-center gap-x-4 gap-y-3 border-b border-line py-5 sm:grid-cols-[minmax(0,2fr)_1fr_1fr_1.2fr_auto]">
                <div className="col-span-3 sm:col-span-1">
                  <h2 className="text-xl font-semibold">{meal.recipe.name || "وجبة بلا اسم"}</h2>
                  <p className="text-sm text-soft">{meal.channel === "app" ? "تطبيق التوصيل" : "بيع مباشر"}</p>
                </div>
                <Figure label="التكلفة" value={money(cost)} />
                <Figure label="السعر" value={money(meal.price)} />
                <Figure
                  label={profit < 0 ? "الخسارة" : "الربح"}
                  value={`${money(Math.abs(profit))} (${percent(Math.abs(share))})`}
                  tone={profit < 0 ? "text-loss" : "text-gain"}
                />
                <div className="col-span-3 flex gap-2 sm:col-span-1">
                  <button type="button" onClick={() => onOpen(meal)} className="button border border-line hover:border-sumac hover:text-sumac">
                    عدّل
                  </button>
                  <button type="button" onClick={() => onRemove(meal)} className="button text-soft hover:text-loss">
                    احذف
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}

function Figure({ label, value, tone = "" }: { label: string; value: string; tone?: string }) {
  return (
    <p className="min-w-0">
      <span className="block text-sm text-soft">{label}</span>
      <span className={`font-semibold tabular-nums ${tone}`}>{value}</span>
    </p>
  );
}
