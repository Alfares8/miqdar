import { useEffect, useRef, useState } from "react";
import { FREE_MEALS } from "../meals";

/** Opens when the free plan is full. Payment is left out of the demo and says so. */
export function PlanDialog({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [plan, setPlan] = useState<"month" | "year">("month");
  const [asked, setAsked] = useState(false);

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="plan-title"
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl bg-white p-6 text-ink backdrop:bg-sumac-deep/70"
    >
      <h2 id="plan-title" className="text-2xl font-bold">
        الخطة المجانية ممتلئة
      </h2>
      <p className="mt-2">تحفظ الخطة المجانية {FREE_MEALS} وجبات. الاشتراك يحفظ كل وجباتك بلا حد.</p>

      <fieldset className="mt-5 grid grid-cols-2 gap-3">
        <legend className="mb-2 font-semibold">اختر الاشتراك</legend>
        {(
          [
            ["month", "شهري"],
            ["year", "سنوي"],
          ] as const
        ).map(([key, word]) => (
          <label
            key={key}
            className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-line px-4 font-semibold has-checked:border-sumac has-checked:bg-sumac/5"
          >
            <input type="radio" name="plan" className="size-5 accent-sumac" checked={plan === key} onChange={() => setPlan(key)} />
            {word}
          </label>
        ))}
      </fieldset>

      <div className="mt-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => setAsked(true)} className="button bg-sumac text-white hover:bg-sumac-deep">
          تابع إلى الدفع
        </button>
        <button type="button" onClick={() => dialog.current?.close()} className="button text-soft hover:text-ink">
          ليس الآن
        </button>
      </div>
      <p className="mt-3 min-h-6 text-sm" role="status">
        {asked && "هذا نموذج للتجربة، والدفع غير مفعّل فيه. تُربط هنا بوابة الدفع التي يختارها صاحب التطبيق."}
      </p>
    </dialog>
  );
}
