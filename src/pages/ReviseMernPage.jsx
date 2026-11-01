import { REVISE_COUNT, REVISE_GROUPS } from '../data/revise/index.js';
import QaSections from '../components/QaSections.jsx';

export default function ReviseMernPage() {
  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">📝 Revise MERN</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-400">
        The {REVISE_COUNT} questions most likely to come up across {REVISE_GROUPS.length} topics, each with a short answer
        you can say out loud. Read it top to bottom just before the interview.
      </p>
      <QaSections groups={REVISE_GROUPS} />
    </div>
  );
}
