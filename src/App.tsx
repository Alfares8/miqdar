import { type ReactNode, useEffect, useRef, useState } from "react";
import { Ingredients } from "./components/Ingredients";
import { Meals } from "./components/Meals";
import { NumberField } from "./components/NumberField";
import { PlanDialog } from "./components/PlanDialog";
import { Result, verdict } from "./components/Result";
import { useStored } from "./hooks";
import { type Channel, type Draft, emptyDraft, exampleDraft, FREE_MEALS, type Meal, newId, termsFor } from "./meals";
import { money } from "./numbers";
import { mealCost, type Recipe, roundUp, splitPrice, suggestedPrice, type Terms } from "./pricing";

type View = "price" | "meals";

export function App() {
  const [view, setView] = useState<View>("price");
  const [draft, setDraft] = useStored<Draft>("miqdar:draft", exampleDraft);
  const [saved, setSaved] = useStored<Meal[]>("miqdar:meals", () => []);
  const [channel, setChannel] = useState<Channel>("app");
  const [trial, setTrial] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [full, setFull] = useState(false);
  const [removed, setRemoved] = useState<Meal | null>(null);

  const { recipe, current } = draft;
  const terms = termsFor(channel, draft.terms);
  const cost = mealCost(recipe);
  const exact = suggestedPrice(cost.total, terms);
  const suggested = exact === null ? null : roundUp(exact);
  const price = trial ?? suggested ?? 0;

  /** Every edit goes back to the suggested price; a tried price belonged to the old numbers. */
  const change = (next: Partial<Draft>) => {
    setDraft((now) => ({ ...now, ...next }));
    setTrial(null);
    setNote("");
  };
  const changeRecipe = (next: Partial<Recipe>) => change({ recipe: { ...recipe, ...next } });
  const changeTerms = (next: Partial<Terms>) => change({ terms: { ...draft.terms, ...next } });

  const start = (next: Draft) => {
    setRemoved(null);
    setDraft(next);
    setTrial(null);
    setNote("");
    setView("price");
    scrollTo({ top: 0 });
  };

  const save = () => {
    const known = saved.some((meal) => meal.mealId === draft.mealId);
    if (!known && saved.length >= FREE_MEALS) {
      setFull(true);
      return;
    }
    const mealId = known && draft.mealId ? draft.mealId : newId();
    const meal: Meal = { ...draft, mealId, channel, price };
    setSaved((now) => (known ? now.map((old) => (old.mealId === mealId ? meal : old)) : [...now, meal]));
    setDraft((now) => ({ ...now, mealId }));
    setNote(`حُفظت ${recipe.name || "الوجبة"} في «وجباتي».`);
  };

  const open = (meal: Meal) => {
    start({ mealId: meal.mealId, recipe: meal.recipe, terms: meal.terms, current: meal.current });
    setChannel(meal.channel);
    setTrial(meal.price);
  };

  return (
    <>
      <Header view={view} onView={setView} count={saved.length} />

      {view === "meals" ? (
        <Meals
          meals={saved}
          onOpen={open}
          onNew={() => start(emptyDraft())}
          removed={removed}
          onRemove={(meal) => {
            setSaved((now) => now.filter((other) => other.mealId !== meal.mealId));
            setRemoved(meal);
          }}
          onRestore={() => {
            if (removed) setSaved((now) => [...now, removed]);
            setRemoved(null);
          }}
        />
      ) : (
        <main className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(24rem,31rem)]">
          <div className="px-4 pt-8 pb-6 sm:px-8 lg:col-start-1 lg:row-start-1 lg:pt-10 xl:px-14">
            <h1 className="text-4xl font-bold sm:text-5xl">كم سعر وجبتك؟</h1>
            <p className="mt-2 max-w-xl text-lg text-soft">
              اكتب المقادير والمصاريف، فيظهر السعر الذي يغطي التكلفة والعمولة ويترك لك ربحاً.
            </p>
          </div>

          <ResultColumn price={price} profit={splitPrice(price, cost.total, terms).profit} show={cost.total > 0 && suggested !== null}>
            <Result
              cost={cost}
              terms={terms}
              channel={channel}
              onChannel={(next) => {
                setChannel(next);
                setTrial(null);
                setNote("");
              }}
              suggested={suggested}
              price={price}
              current={current}
              onPrice={setTrial}
              mealsPerMonth={recipe.mealsPerMonth}
              saveLabel={draft.mealId ? "احفظ التعديل" : "احفظ الوجبة"}
              onSave={save}
              note={note}
            />
          </ResultColumn>

          <form className="space-y-12 px-4 py-10 sm:px-8 lg:col-start-1 lg:row-start-2 lg:pt-4 xl:px-14" onSubmit={(event) => event.preventDefault()}>
            <section aria-labelledby="meal-title">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="meal-title" className="text-2xl font-bold">
                  الوجبة
                </h2>
                <button type="button" className="button text-sumac hover:underline" onClick={() => start(emptyDraft())}>
                  ابدأ وجبة جديدة
                </button>
              </div>
              <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <label className="block">
                  <span className="mb-1 block text-sm text-soft">اسم الوجبة</span>
                  <span className="field">
                    <input
                      className="w-full"
                      value={recipe.name}
                      placeholder="مثل: كبسة دجاج"
                      onChange={(event) => changeRecipe({ name: event.target.value })}
                    />
                  </span>
                </label>
                <NumberField
                  label="عدد الوجبات من الوصفة"
                  value={recipe.portions}
                  onChange={(portions) => changeRecipe({ portions })}
                />
              </div>
            </section>

            <section aria-labelledby="ingredients-title">
              <h2 id="ingredients-title" className="text-2xl font-bold">
                المقادير
              </h2>
              <p className="mt-1 mb-4 text-soft">الهدر هو ما ترميه: العظم والقشر والتالف.</p>
              <Ingredients items={recipe.ingredients} onChange={(ingredients) => changeRecipe({ ingredients })} />
            </section>

            <section aria-labelledby="costs-title">
              <h2 id="costs-title" className="text-2xl font-bold">
                التغليف والوقت والمصاريف
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4 xl:grid-cols-3">
                <NumberField
                  label="التغليف لكل وجبة"
                  unit="ريال"
                  value={recipe.packaging}
                  onChange={(packaging) => changeRecipe({ packaging })}
                />
                <NumberField
                  label="وقت تحضير الوصفة"
                  unit="دقيقة"
                  value={recipe.minutes}
                  onChange={(minutes) => changeRecipe({ minutes })}
                />
                <NumberField
                  label="أجرة ساعة العمل"
                  unit="ريال"
                  value={recipe.hourly}
                  onChange={(hourly) => changeRecipe({ hourly })}
                />
                <NumberField
                  label="مصاريف الشهر"
                  unit="ريال"
                  hint="إيجار وكهرباء ورواتب"
                  value={recipe.monthly}
                  onChange={(monthly) => changeRecipe({ monthly })}
                />
                <NumberField
                  label="وجبات تبيعها في الشهر"
                  hint="كل الأصناف معاً"
                  value={recipe.mealsPerMonth}
                  onChange={(mealsPerMonth) => changeRecipe({ mealsPerMonth })}
                />
              </div>
            </section>

            <section aria-labelledby="terms-title">
              <h2 id="terms-title" className="text-2xl font-bold">
                البيع
              </h2>
              <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-4 xl:grid-cols-3">
                <NumberField
                  label="عمولة تطبيق التوصيل"
                  unit="%"
                  hint="كما تُخصم منك فعلاً"
                  max={100}
                  value={draft.terms.commission}
                  onChange={(commission) => changeTerms({ commission })}
                />
                <NumberField
                  label="الربح الذي تريده"
                  unit="%"
                  hint="من سعر البيع"
                  max={100}
                  value={draft.terms.profit}
                  onChange={(profit) => changeTerms({ profit })}
                />
                <NumberField
                  label="سعرك الحالي"
                  unit="ريال"
                  hint="اختياري، للمقارنة"
                  value={current}
                  onChange={(next) => change({ current: next })}
                />
              </div>
              <label className="mt-5 flex min-h-11 w-fit cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  className="size-5 accent-sumac"
                  checked={draft.terms.vat}
                  onChange={(event) => changeTerms({ vat: event.target.checked })}
                />
                مسجّل في ضريبة القيمة المضافة (15%)
              </label>
            </section>
          </form>
        </main>
      )}

      <footer className="border-t border-line px-4 py-6 pb-24 text-sm text-soft sm:px-8 lg:pb-6 xl:px-14">
        نموذج للتجربة. أسعار المثال تقريبية، فاكتب أسعارك. ما تكتبه يبقى في متصفحك فقط.
      </footer>

      {full && <PlanDialog onClose={() => setFull(false)} />}
    </>
  );
}

function Header({ view, onView, count }: { view: View; onView: (view: View) => void; count: number }) {
  const tab = (key: View, word: string) => (
    <button
      type="button"
      aria-current={view === key ? "page" : undefined}
      onClick={() => {
        onView(key);
        scrollTo({ top: 0 });
      }}
      className="button px-3 text-soft hover:text-ink aria-[current=page]:text-sumac aria-[current=page]:underline aria-[current=page]:decoration-3 aria-[current=page]:underline-offset-8"
    >
      {word}
    </button>
  );
  return (
    <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-2 sm:px-8 xl:px-14">
      <p className="font-display text-3xl font-bold text-sumac">مقدار</p>
      <nav className="flex gap-1" aria-label="الأقسام">
        {tab("price", "الحاسبة")}
        {tab("meals", count > 0 ? `وجباتي (${count})` : "وجباتي")}
      </nav>
    </header>
  );
}

/** Holds the price in view: beside the form on wide screens, as a bar at the bottom on a phone. */
function ResultColumn({ children, price, profit, show }: { children: ReactNode; price: number; profit: number; show: boolean }) {
  const column = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false);
  const [top, setTop] = useState(0);

  // On a low screen the panel is taller than the window. It then stops at its lower edge,
  // so that the jar, the slider and the save button stay beside the form.
  useEffect(() => {
    const target = panel.current;
    if (!target) return;
    const place = () => setTop(Math.min(0, innerHeight - target.offsetHeight));
    const watch = new ResizeObserver(place);
    watch.observe(target);
    addEventListener("resize", place);
    return () => {
      watch.disconnect();
      removeEventListener("resize", place);
    };
  }, []);

  useEffect(() => {
    const target = column.current;
    if (!target) return;
    const watch = new IntersectionObserver(([entry]) => setAway(!entry?.isIntersecting), { rootMargin: "-80px 0px" });
    watch.observe(target);
    return () => watch.disconnect();
  }, []);

  return (
    <div ref={column} className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:bg-sumac">
      <div ref={panel} className="lg:sticky" style={{ top }}>
        {children}
      </div>
      {show && away && (
        <button
          type="button"
          onClick={() => column.current?.scrollIntoView({ behavior: "smooth" })}
          className="fixed inset-x-0 bottom-0 z-10 flex min-h-16 items-center justify-between gap-3 bg-sumac px-4 pb-[env(safe-area-inset-bottom)] text-white lg:hidden"
        >
          <span className="font-display text-2xl font-bold tabular-nums">{money(price)} ريال</span>
          <span className="text-sm">{verdict(profit)}</span>
        </button>
      )}
    </div>
  );
}
