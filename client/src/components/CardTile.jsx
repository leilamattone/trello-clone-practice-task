import { Draggable } from '@hello-pangea/dnd';
import DueDateBadge from './DueDateBadge.jsx';

export default function CardTile({ card, index, onClick }) {
  return (
    <Draggable draggableId={card.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className="rounded-lg p-2.5 mb-2 cursor-pointer group transition-all duration-150"
          style={{
            ...provided.draggableProps.style,
            background: 'var(--card-bg)',
            border: snapshot.isDragging
              ? '1px solid rgba(99,102,241,0.4)'
              : '1px solid var(--border-subtle)',
            boxShadow: snapshot.isDragging
              ? '0 10px 35px rgba(0,0,0,0.5), 0 0 0 1px rgba(99,102,241,0.35), 0 0 20px rgba(99,102,241,0.12)'
              : 'var(--shadow-card)',
            transform: snapshot.isDragging
              ? `${provided.draggableProps.style?.transform} rotate(2deg)`
              : provided.draggableProps.style?.transform,
          }}
          onMouseEnter={(e) => {
            if (!snapshot.isDragging) {
              e.currentTarget.style.border = '1px solid rgba(99,102,241,0.38)';
              e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.3), 0 0 0 1px rgba(99,102,241,0.18), 0 0 14px rgba(99,102,241,0.08)';
            }
          }}
          onMouseLeave={(e) => {
            if (!snapshot.isDragging) {
              e.currentTarget.style.border = '1px solid var(--border-subtle)';
              e.currentTarget.style.boxShadow = 'var(--shadow-card)';
            }
          }}
        >
          {/* Labels */}
          {card.labels && card.labels.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-2">
              {card.labels.map((label) => (
                <span
                  key={label.id}
                  className="h-1.5 rounded-full inline-block opacity-90"
                  style={{ backgroundColor: label.color, width: '2.25rem' }}
                  title={label.text}
                />
              ))}
            </div>
          )}

          {/* Title */}
          <p className="text-sm leading-snug" style={{ color: 'var(--text-soft)' }}>{card.title}</p>

          {/* Meta badges */}
          {(card.dueDate || card.difficulty || (card.checklists && card.checklists.length > 0)) && (
            <div className="flex items-center gap-1.5 mt-2 flex-wrap">
              {card.difficulty && (
                <DifficultyBadge difficulty={card.difficulty} />
              )}
              {card.dueDate && <DueDateBadge date={card.dueDate} />}
              {card.checklists && card.checklists.length > 0 && (
                <ChecklistBadge checklists={card.checklists} />
              )}
            </div>
          )}
        </div>
      )}
    </Draggable>
  );
}

function DifficultyBadge({ difficulty }) {
  const styles = {
    EASY:   { bg: 'rgba(16,185,129,0.12)',  color: '#34d399', border: 'rgba(16,185,129,0.25)'  },
    MEDIUM: { bg: 'rgba(245,158,11,0.12)',  color: '#fbbf24', border: 'rgba(245,158,11,0.25)'  },
    HARD:   { bg: 'rgba(239,68,68,0.12)',   color: '#f87171', border: 'rgba(239,68,68,0.25)'   },
  };
  const s = styles[difficulty] || styles.EASY;
  return (
    <span
      className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full font-mono"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}` }}
    >
      {difficulty.charAt(0) + difficulty.slice(1).toLowerCase()}
    </span>
  );
}

function ChecklistBadge({ checklists }) {
  const checked = checklists.reduce((a, cl) => a + (cl.items?.filter((i) => i.checked).length || 0), 0);
  const total = checklists.reduce((a, cl) => a + (cl.items?.length || 0), 0);
  const done = total > 0 && checked === total;
  return (
    <span
      className="text-[10px] flex items-center gap-1 px-1.5 py-0.5 rounded-full font-mono"
      style={{
        background: done ? 'rgba(16,185,129,0.12)' : 'var(--bg-s2)',
        color: done ? '#34d399' : 'var(--text-muted)',
        border: done ? '1px solid rgba(16,185,129,0.25)' : '1px solid var(--border-subtle)',
      }}
    >
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
      {checked}/{total}
    </span>
  );
}
