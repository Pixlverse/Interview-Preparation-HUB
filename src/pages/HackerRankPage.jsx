import { HR_COUNT, HR_GROUPS, HR_SOURCES, HR_UPDATED } from '../data/hackerrank/index.js';
import QaSections from '../components/QaSections.jsx';

export default function HackerRankPage() {
  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">🎯 HackerRank Assessment</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        Prep for the face-to-face round of the <strong>Full Stack Development Subject Matter Expert (SME)</strong> role at
        HackerRank, Bengaluru (via Zysk Technologies): the company, Chakra, Astra, and the {HR_COUNT} questions and answers
        most worth preparing.
      </p>

      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-sm text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/20 dark:text-amber-200">
        No one has posted publicly about this exact SME round, so the questions are educated guesses based on the role and
        HackerRank's own material. Facts about HackerRank were researched on {HR_UPDATED}; product names change fast, so
        re-check hackerrank.com the morning of the interview.
      </div>

      <QaSections groups={HR_GROUPS} />

      <section id="sources" className="mt-12 scroll-mt-4 border-t border-slate-200 pt-6 dark:border-slate-800">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">🔗 Sources</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-6 text-[0.95rem]">
          {HR_SOURCES.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="text-indigo-700 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-indigo-200"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
