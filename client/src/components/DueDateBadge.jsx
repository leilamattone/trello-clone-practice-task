export default function DueDateBadge({ date }) {
  if (!date) return null;

  const dueDate = new Date(date);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDateNormalized = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
  const diffDays = Math.round((dueDateNormalized.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  let style;
  if (diffDays < 0) {
    style = { background: 'rgba(239,68,68,0.13)', color: '#f87171', border: '1px solid rgba(239,68,68,0.28)' };
  } else if (diffDays === 0) {
    style = { background: 'rgba(234,179,8,0.13)', color: '#fbbf24', border: '1px solid rgba(234,179,8,0.28)' };
  } else {
    style = { background: 'var(--bg-s2)', color: 'var(--text-muted)', border: '1px solid var(--border-subtle)' };
  }

  const formatted = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <span
      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium font-mono"
      style={style}
    >
      <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
      {formatted}
    </span>
  );
}
