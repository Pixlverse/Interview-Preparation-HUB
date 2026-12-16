import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { allTopics, getStack } from '../data/index.js';
import { JD_MAPS } from '../data/jd/index.js';
import { useStudy } from '../context/StudyContext.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import RichText from '../components/RichText.jsx';
import NotFound from './NotFound.jsx';

const TIER = {
  must: { label: 'Must-have', cls: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' },
  duty: { label: 'Day-to-day duty', cls: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' },
  wish: { label: 'Wish list', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300' },
  nice: { label: 'Nice to have', cls: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300' },
  soft: { label: 'Personal competency', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
};

const byKey = Object.fromEntries(allTopics.map((t) => [t.key, t]));

/**
 * One job description, line by line: what each line asks for and the topics that prepare you for it,
 * with your progress on each line. The study plan below it gives the order to work through the stacks.
 */
export default function JdMapPage() {
  const { jdId } = useParams();
  const jd = JD_MAPS[jdId];
  const { learned } = useStudy();
  const [tier, setTier] = useState('all');
  if (!jd) return <NotFound />;

  const lines = jd.lines.map((l) => ({ ...l, topics: l.topics.map((k) => byKey[k]).filter(Boolean) }));
  const keys = [...new Set(lines.flatMap((l) => l.topics.map((t) => t.key)))];
  const done = keys.filter((k) => learned[k]).length;
  const shown = tier === 'all' ? lines : lines.filter((l) => l.tier === tier);

  return (
    <div>
      <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">{jd.company}</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">{jd.role}</h1>
      <p className="mt-1 text-slate-500 dark:text-slate-400">{jd.meta}</p>

      <section className="mt-5 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5 dark:border-indigo-900 dark:bg-indigo-950/30">
        <RichText text={jd.intro} className="text-[15.5px] text-slate-700 dark:text-slate-300" />
        <div className="mt-4 max-w-md">
          <ProgressBar done={done} total={keys.length} label="Topics this JD needs" />
        </div>
      </section>

      <h2 className="mt-8 mb-3 text-lg font-bold">Study plan</h2>
      <ol className="grid gap-2 sm:grid-cols-2">
        {jd.plan.map((p, i) => {
          const stack = getStack(p.stack);
          if (!stack) return null;
          const d = stack.topics.filter((t) => learned[t.key]).length;
          return (
            <li key={p.stack}>
              <Link
                to={`/stack/${stack.id}`}
                className="flex h-full gap-3 rounded-xl border border-slate-200 p-3 hover:border-indigo-300 dark:border-slate-800 dark:hover:border-indigo-700"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-indigo-600 text-sm font-bold text-white">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-slate-900 dark:text-slate-100">
                    {stack.icon} {stack.title}
                  </span>
                  <span className="block text-sm text-slate-500 dark:text-slate-400">{p.why}</span>
                  <span className="mt-2 block">
                    <ProgressBar done={d} total={stack.topics.length} size="sm" />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      <div className="mt-10 mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">The JD, line by line</h2>
        <select
          value={tier}
          onChange={(e) => setTier(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
          aria-label="Filter JD lines"
        >
          <option value="all">All lines</option>
          {Object.entries(TIER).map(([k, v]) => (
            <option key={k} value={k}>
              {v.label}
            </option>
          ))}
        </select>
      </div>

      <ul className="space-y-3">
        {shown.map((l) => {
          const d = l.topics.filter((t) => learned[t.key]).length;
          return (
            <li key={l.text} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${TIER[l.tier].cls}`}>{TIER[l.tier].label}</span>
                {l.topics.length > 0 && (
                  <span className="text-xs tabular-nums text-slate-500">
                    {d}/{l.topics.length} learned
                  </span>
                )}
              </div>
              <p className="mt-2 font-medium text-slate-900 dark:text-slate-100">{l.text}</p>
              {l.plain && <RichText text={l.plain} className="mt-1 text-sm text-slate-600 dark:text-slate-400" />}
              {l.topics.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {l.topics.map((t) => (
                    <Link
                      key={t.key}
                      to={`/stack/${t.stackId}/${t.id}`}
                      className={`rounded-md border px-2 py-0.5 text-[13px] ${
                        learned[t.key]
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'border-slate-300 text-slate-700 hover:border-indigo-400 hover:text-indigo-700 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {learned[t.key] && '✓ '}
                      {getStack(t.stackId)?.icon} {t.title}
                    </Link>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
