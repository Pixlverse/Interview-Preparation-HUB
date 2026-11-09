import { SCENARIO_COUNT, SCENARIO_GROUPS } from '../data/scenarios/index.js';
import QaSections from '../components/QaSections.jsx';

export default function ScenariosPage() {
  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">🧠 Real-World Scenarios</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        {SCENARIO_COUNT} "what would you do if…" problems from real production systems, in {SCENARIO_GROUPS.length}{' '}
        groups. Each answer explains what actually goes wrong, the tools that fix it and what each tool is, what happens
        when the fix itself fails, and a short version to say in the interview.
      </p>

      <div className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 text-sm text-indigo-900 dark:border-indigo-900/70 dark:bg-indigo-950/20 dark:text-indigo-200">
        <strong>How to answer any scenario:</strong> (1) ask a clarifying question about scale and what matters most,
        (2) say what goes wrong and why, (3) give the simplest fix first, (4) add the stronger fix for bigger scale, (5)
        say what happens if that fails too and how you would notice (monitoring). Interviewers care more about the
        reasoning than the tool names.
      </div>

      <QaSections groups={SCENARIO_GROUPS} />
    </div>
  );
}
