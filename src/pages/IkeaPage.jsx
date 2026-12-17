import { useSearchParams } from 'react-router-dom';
import { IKEA_PREP } from '../data/ikea/prep.js';
import { useStudy } from '../context/StudyContext.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import RichText from '../components/RichText.jsx';

const keyOf = (tab, card) => `ikea-prep/${tab}/${card}`;

/** The short IKEA prep: one tab per area, each a list of question cards you open, practise out loud and tick. */
export default function IkeaPage() {
  const { learned, toggleLearned } = useStudy();
  const [params, setParams] = useSearchParams();
  const tab = IKEA_PREP.tabs.find((t) => t.id === params.get('tab')) || IKEA_PREP.tabs[0];
  const all = IKEA_PREP.tabs.flatMap((t) => t.cards.map((c) => keyOf(t.id, c.id)));
  const done = all.filter((k) => learned[k]).length;

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">🟦 {IKEA_PREP.title}</h1>
      <p className="mt-1 text-slate-500 dark:text-slate-400">{IKEA_PREP.role}</p>
      <section className="mt-5 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 dark:border-indigo-900 dark:bg-indigo-950/30">
        <RichText text={IKEA_PREP.intro} className="text-[15.5px] text-slate-700 dark:text-slate-300" />
        <div className="mt-4 max-w-md">
          <ProgressBar done={done} total={all.length} label="Practised" />
        </div>
      </section>

      <div role="tablist" aria-label="IKEA prep sections" className="thin-scroll mt-6 flex gap-1.5 overflow-x-auto border-b border-slate-200 pb-px dark:border-slate-800">
        {IKEA_PREP.tabs.map((t) => {
          const on = t.id === tab.id;
          const d = t.cards.filter((c) => learned[keyOf(t.id, c.id)]).length;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setParams({ tab: t.id }, { replace: true })}
              className={`-mb-px shrink-0 rounded-t-lg border-b-2 px-3 py-2 text-sm font-medium ${
                on
                  ? 'border-indigo-600 text-indigo-700 dark:text-indigo-300'
                  : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {t.icon} {t.label}
              <span className="ml-1.5 text-xs tabular-nums text-slate-400">
                {d}/{t.cards.length}
              </span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="mt-5">
        <RichText text={tab.lead} className="mb-5 text-[15px] text-slate-600 dark:text-slate-400" />
        <div className="space-y-2.5">
          {tab.cards.map((c, i) => {
            const k = keyOf(tab.id, c.id);
            return (
              <details key={c.id} className="group rounded-xl border border-slate-200 bg-white open:shadow-sm dark:border-slate-800 dark:bg-slate-900/40">
                <summary className="flex cursor-pointer list-none items-start gap-3 p-4 [&::-webkit-details-marker]:hidden">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-500 dark:bg-slate-800">
                    {i + 1}
                  </span>
                  <span className="flex-1 font-semibold text-slate-900 dark:text-slate-100">{c.q}</span>
                  {learned[k] && <span className="text-sm text-emerald-500">✓</span>}
                  <span className="text-slate-400 transition-transform group-open:rotate-90">▶</span>
                </summary>
                <div className="border-t border-slate-100 px-4 pb-4 pt-3 dark:border-slate-800">
                  <RichText text={c.a} className="text-[15px] text-slate-700 dark:text-slate-300" />
                  <label className="mt-4 inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <input type="checkbox" checked={!!learned[k]} onChange={() => toggleLearned(k)} className="h-4 w-4 accent-emerald-600" />
                    Practised out loud
                  </label>
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </div>
  );
}
