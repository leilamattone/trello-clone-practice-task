import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import * as cardDetailsApi from '../api/cardDetails.js';
import * as cardsApi from '../api/cards.js';
import DueDateBadge from './DueDateBadge.jsx';

const LABEL_COLORS = ['#22c55e', '#eab308', '#f97316', '#ef4444', '#a855f7', '#06b6d4'];

// ─── Shared input style helpers ────────────────────────────
const inputStyle = {
  background: 'var(--input-bg)',
  border: '1px solid var(--border-normal)',
  color: 'var(--text-primary)',
};
function onInputFocus(e) {
  e.target.style.border = '1px solid rgba(99,102,241,0.55)';
  e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)';
}
function onInputBlur(e) {
  e.target.style.border = '1px solid var(--border-normal)';
  e.target.style.boxShadow = 'none';
}

function SectionLabel({ children }) {
  return (
    <h3 className="text-[10px] font-bold uppercase tracking-[0.14em] mb-2.5 font-mono"
      style={{ color: 'var(--text-secondary)' }}>
      {children}
    </h3>
  );
}

function Divider() {
  return <div className="my-5" style={{ borderTop: '1px solid var(--border-subtle)' }} />;
}

export default function CardModal({ card: initialCard, listId, onClose, onUpdate }) {
  const [card, setCard] = useState(initialCard);
  const [editingTitle, setEditingTitle] = useState(false);
  const [title, setTitle] = useState(initialCard.title);
  const [editingDesc, setEditingDesc] = useState(false);
  const [description, setDescription] = useState(initialCard.description || '');
  const [dueDate, setDueDate] = useState(initialCard.dueDate ? initialCard.dueDate.slice(0, 10) : '');
  const [showLabelForm, setShowLabelForm] = useState(false);
  const [labelText, setLabelText] = useState('');
  const [labelColor, setLabelColor] = useState(LABEL_COLORS[0]);
  const [newChecklistTitle, setNewChecklistTitle] = useState('');
  const [showChecklistForm, setShowChecklistForm] = useState(false);
  const [newItemTexts, setNewItemTexts] = useState({});
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const modalRef = useRef(null);
  const titleInputRef = useRef(null);

  async function refreshCard() {
    try {
      const fullCard = await cardDetailsApi.getCard(card.id);
      setCard(fullCard);
      onUpdate(fullCard);
    } catch { /* keep existing data */ }
  }

  useEffect(() => { refreshCard(); }, []);

  useEffect(() => {
    if (editingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [editingTitle]);

  useEffect(() => {
    function handleEsc(e) { if (e.key === 'Escape') onClose(); }
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  function handleBackdropClick(e) { if (e.target === e.currentTarget) onClose(); }

  async function saveTitle() {
    if (!title.trim()) { setTitle(card.title); setEditingTitle(false); return; }
    try {
      const updated = await cardsApi.updateCard(listId, card.id, { title: title.trim() });
      setCard((prev) => ({ ...prev, title: updated.title }));
      onUpdate({ ...card, title: updated.title });
    } catch {
      toast.error('Failed to update title');
      setTitle(card.title);
    }
    setEditingTitle(false);
  }

  async function saveDescription() {
    try {
      const updated = await cardsApi.updateCard(listId, card.id, { description });
      setCard((prev) => ({ ...prev, description: updated.description }));
      onUpdate({ ...card, description: updated.description });
    } catch { toast.error('Failed to update description'); }
    setEditingDesc(false);
  }

  async function saveDueDate(value) {
    setDueDate(value);
    try {
      const payload = value ? { dueDate: value } : { dueDate: null };
      const updated = await cardsApi.updateCard(listId, card.id, payload);
      setCard((prev) => ({ ...prev, dueDate: updated.dueDate }));
      onUpdate({ ...card, dueDate: updated.dueDate });
    } catch { toast.error('Failed to update due date'); }
  }

  async function saveDifficulty(value) {
    try {
      const updated = await cardsApi.updateCard(listId, card.id, { difficulty: value });
      setCard((prev) => ({ ...prev, difficulty: updated.difficulty }));
      onUpdate({ ...card, difficulty: updated.difficulty });
    } catch { toast.error('Failed to update difficulty'); }
  }

  async function handleAddLabel() {
    if (!labelText.trim()) return;
    try {
      await cardDetailsApi.addLabel(card.id, { text: labelText.trim(), color: labelColor });
      await refreshCard();
      setLabelText('');
      setShowLabelForm(false);
    } catch { toast.error('Failed to add label'); }
  }

  async function handleDeleteLabel(labelId) {
    try {
      await cardDetailsApi.deleteLabel(card.id, labelId);
      await refreshCard();
    } catch { toast.error('Failed to delete label'); }
  }

  async function handleAddChecklist() {
    if (!newChecklistTitle.trim()) return;
    try {
      await cardDetailsApi.addChecklist(card.id, { title: newChecklistTitle.trim() });
      await refreshCard();
      setNewChecklistTitle('');
      setShowChecklistForm(false);
    } catch { toast.error('Failed to add checklist'); }
  }

  async function handleDeleteChecklist(checklistId) {
    try {
      await cardDetailsApi.deleteChecklist(card.id, checklistId);
      await refreshCard();
    } catch { toast.error('Failed to delete checklist'); }
  }

  async function handleAddChecklistItem(checklistId) {
    const text = newItemTexts[checklistId]?.trim();
    if (!text) return;
    try {
      await cardDetailsApi.addChecklistItem(card.id, checklistId, { text });
      await refreshCard();
      setNewItemTexts((prev) => ({ ...prev, [checklistId]: '' }));
    } catch { toast.error('Failed to add item'); }
  }

  async function handleToggleItem(checklistId, itemId) {
    try {
      await cardDetailsApi.toggleChecklistItem(card.id, checklistId, itemId);
      await refreshCard();
    } catch { toast.error('Failed to toggle item'); }
  }

  async function handleDeleteItem(checklistId, itemId) {
    try {
      await cardDetailsApi.deleteChecklistItem(card.id, checklistId, itemId);
      await refreshCard();
    } catch { toast.error('Failed to delete item'); }
  }

  async function handleAddComment() {
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      await cardDetailsApi.addComment(card.id, { text: commentText.trim() });
      setCommentText('');
      await refreshCard();
    } catch { toast.error('Failed to post comment'); }
    finally { setSubmittingComment(false); }
  }

  const difficultyOptions = [
    { value: 'EASY',   label: 'Easy',
      active:   { bg: 'rgba(16,185,129,0.14)',  color: '#34d399', border: 'rgba(16,185,129,0.3)',  shadow: '0 0 12px rgba(16,185,129,0.18)'  },
      inactive: { bg: 'var(--bg-s2)', color: 'var(--text-muted)', border: 'var(--border-subtle)' },
    },
    { value: 'MEDIUM', label: 'Medium',
      active:   { bg: 'rgba(245,158,11,0.14)',  color: '#fbbf24', border: 'rgba(245,158,11,0.3)',  shadow: '0 0 12px rgba(245,158,11,0.18)'  },
      inactive: { bg: 'var(--bg-s2)', color: 'var(--text-muted)', border: 'var(--border-subtle)' },
    },
    { value: 'HARD',   label: 'Hard',
      active:   { bg: 'rgba(239,68,68,0.14)',   color: '#f87171', border: 'rgba(239,68,68,0.3)',   shadow: '0 0 12px rgba(239,68,68,0.18)'   },
      inactive: { bg: 'var(--bg-s2)', color: 'var(--text-muted)', border: 'var(--border-subtle)' },
    },
  ];

  return (
    <div
      className="fixed inset-0 flex items-start justify-center z-50 overflow-y-auto py-12 px-4"
      style={{ background: 'var(--backdrop)', backdropFilter: 'blur(6px)' }}
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="w-full max-w-2xl relative rounded-2xl p-6 animate-slide-up"
        style={{
          background: 'var(--modal-bg)',
          border: '1px solid var(--border-normal)',
          boxShadow: 'var(--shadow-modal)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg transition-all"
          style={{ color: 'var(--text-secondary)' }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--border-subtle)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* ── Title ───────────────────────────────────────── */}
        <div className="mb-5 pr-10">
          {editingTitle ? (
            <input
              ref={titleInputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveTitle();
                if (e.key === 'Escape') { setTitle(card.title); setEditingTitle(false); }
              }}
              className="text-xl font-bold w-full rounded-lg px-3 py-1.5 outline-none font-display"
              style={{
                background: 'var(--input-bg)',
                border: '1px solid rgba(99,102,241,0.5)',
                boxShadow: '0 0 0 3px rgba(99,102,241,0.12)',
                color: 'var(--text-primary)',
              }}
            />
          ) : (
            <h2
              onClick={() => setEditingTitle(true)}
              className="text-xl font-bold font-display cursor-pointer rounded-lg px-3 py-1.5 -mx-3 transition-all"
              style={{ color: 'var(--text-primary)' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--border-subtle)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
            >
              {card.title}
            </h2>
          )}
        </div>

        <Divider />

        {/* ── Labels ──────────────────────────────────────── */}
        <div className="mb-0">
          <SectionLabel>Labels</SectionLabel>
          <div className="flex flex-wrap gap-2 mb-2.5">
            {card.labels?.map((label) => (
              <span
                key={label.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold text-white"
                style={{ backgroundColor: label.color, boxShadow: `0 0 10px ${label.color}40` }}
              >
                {label.text}
                <button
                  onClick={() => handleDeleteLabel(label.id)}
                  className="hover:bg-white/25 rounded-full p-0.5 transition-colors"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            ))}
          </div>

          {showLabelForm ? (
            <div className="rounded-xl p-3" style={{ background: 'var(--checklist-bg)', border: '1px solid var(--border-subtle)' }}>
              <input
                type="text"
                placeholder="Label text"
                value={labelText}
                onChange={(e) => setLabelText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddLabel()}
                className="w-full rounded-lg px-3 py-1.5 text-sm mb-2.5 outline-none transition-all"
                style={inputStyle}
                onFocus={onInputFocus}
                onBlur={onInputBlur}
              />
              <div className="flex gap-2 mb-3">
                {LABEL_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setLabelColor(color)}
                    className="w-8 h-8 rounded-full transition-all duration-150"
                    style={{
                      backgroundColor: color,
                      transform: labelColor === color ? 'scale(1.2)' : 'scale(1)',
                      boxShadow: labelColor === color ? `0 0 0 2px var(--modal-bg), 0 0 0 4px ${color}, 0 0 12px ${color}60` : 'none',
                    }}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleAddLabel}
                  className="px-3 py-1.5 rounded-lg text-sm font-semibold text-white transition-all"
                  style={{ background: 'linear-gradient(135deg, #4f46e5, #0891b2)' }}
                >
                  Add
                </button>
                <button
                  onClick={() => setShowLabelForm(false)}
                  className="text-sm px-3 py-1.5 transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowLabelForm(true)}
              className="text-sm px-2.5 py-1 rounded-lg transition-all flex items-center gap-1"
              style={{ color: 'var(--text-muted)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(99,102,241,0.08)';
                e.currentTarget.style.color = '#a5b4fc';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'var(--text-muted)';
              }}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add label
            </button>
          )}
        </div>

        <Divider />

        {/* ── Difficulty ──────────────────────────────────── */}
        <div>
          <SectionLabel>Difficulty</SectionLabel>
          <div className="flex gap-2">
            {difficultyOptions.map(({ value, label, active, inactive }) => {
              const isActive = card.difficulty === value;
              const s = isActive ? active : inactive;
              return (
                <button
                  key={value}
                  onClick={() => saveDifficulty(card.difficulty === value ? null : value)}
                  className="px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-150"
                  style={{
                    background: s.bg,
                    color: s.color,
                    border: `1px solid ${s.border}`,
                    boxShadow: isActive ? s.shadow : 'none',
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <Divider />

        {/* ── Due Date ────────────────────────────────────── */}
        <div>
          <SectionLabel>Due Date</SectionLabel>
          <div className="flex items-center gap-3">
            <input
              type="date"
              value={dueDate}
              onChange={(e) => saveDueDate(e.target.value)}
              className="rounded-lg px-3 py-1.5 text-sm outline-none transition-all"
              style={inputStyle}
              onFocus={onInputFocus}
              onBlur={onInputBlur}
            />
            {card.dueDate && (
              <>
                <DueDateBadge date={card.dueDate} />
                <button
                  onClick={() => saveDueDate('')}
                  className="transition-colors"
                  style={{ color: 'var(--text-muted)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = '#f87171'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </>
            )}
          </div>
        </div>

        <Divider />

        {/* ── Description ─────────────────────────────────── */}
        <div>
          <SectionLabel>Description</SectionLabel>
          {editingDesc ? (
            <div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full rounded-lg px-3 py-2.5 text-sm outline-none resize-y transition-all"
                style={inputStyle}
                autoFocus
                onFocus={onInputFocus}
                onBlur={(e) => {
                  e.target.style.border = '1px solid rgba(99,102,241,0.5)';
                  e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)';
                }}
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={saveDescription}
                  className="px-3 py-1.5 rounded-lg text-sm font-semibold text-white transition-all"
                  style={{ background: 'linear-gradient(135deg, #4f46e5, #0891b2)' }}
                >
                  Save
                </button>
                <button
                  onClick={() => { setDescription(card.description || ''); setEditingDesc(false); }}
                  className="text-sm px-3 py-1.5 transition-colors"
                  style={{ color: 'var(--text-secondary)' }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => setEditingDesc(true)}
              className="min-h-[56px] rounded-xl p-3 text-sm cursor-pointer transition-all whitespace-pre-wrap"
              style={{
                background: 'var(--bg-s2)',
                border: '1px solid var(--border-subtle)',
                color: card.description ? 'var(--text-secondary)' : 'var(--text-faint)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'var(--bg-s3)';
                e.currentTarget.style.border = '1px solid var(--border-normal)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'var(--bg-s2)';
                e.currentTarget.style.border = '1px solid var(--border-subtle)';
              }}
            >
              {card.description || 'Click to add a description…'}
            </div>
          )}
        </div>

        {/* ── Checklists ──────────────────────────────────── */}
        {(card.checklists?.length > 0 || showChecklistForm) && <Divider />}

        {card.checklists?.length > 0 && (
          <div className="mb-4">
            <SectionLabel>Checklists</SectionLabel>
            {card.checklists.map((checklist) => {
              const total = checklist.items?.length || 0;
              const checked = checklist.items?.filter((i) => i.checked).length || 0;
              const percent = total > 0 ? Math.round((checked / total) * 100) : 0;
              const done = percent === 100;

              return (
                <div
                  key={checklist.id}
                  className="mb-3 rounded-xl p-3"
                  style={{ background: 'var(--checklist-bg)', border: '1px solid var(--border-subtle)' }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-sm" style={{ color: 'var(--text-soft)' }}>{checklist.title}</h4>
                    <button
                      onClick={() => handleDeleteChecklist(checklist.id)}
                      className="text-xs px-2 py-0.5 rounded transition-all"
                      style={{ color: 'var(--text-muted)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = '#f87171'; e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'transparent'; }}
                    >
                      Delete
                    </button>
                  </div>

                  {/* Progress bar */}
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className="text-[10px] font-mono w-8" style={{ color: done ? '#34d399' : 'var(--text-muted)' }}>
                      {percent}%
                    </span>
                    <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'var(--border-normal)' }}>
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${percent}%`,
                          background: done
                            ? 'linear-gradient(90deg, #10b981, #34d399)'
                            : 'linear-gradient(90deg, #4f46e5, #06b6d4)',
                          boxShadow: done ? '0 0 6px rgba(16,185,129,0.4)' : '0 0 6px rgba(99,102,241,0.3)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Items */}
                  <div className="space-y-0.5 mb-2.5">
                    {checklist.items?.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2.5 group rounded-lg px-2 py-1 transition-colors"
                        onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--border-subtle)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                      >
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => handleToggleItem(checklist.id, item.id)}
                          className="rounded flex-shrink-0"
                        />
                        <span
                          className={`flex-1 text-sm transition-colors ${item.checked ? 'line-through' : ''}`}
                          style={{ color: item.checked ? 'var(--text-faint)' : 'var(--text-secondary)' }}
                        >
                          {item.text}
                        </span>
                        <button
                          onClick={() => handleDeleteItem(checklist.id, item.id)}
                          className="opacity-0 group-hover:opacity-100 transition-all p-0.5"
                          style={{ color: 'var(--text-muted)' }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = '#f87171'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add item */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add an item…"
                      value={newItemTexts[checklist.id] || ''}
                      onChange={(e) => setNewItemTexts((prev) => ({ ...prev, [checklist.id]: e.target.value }))}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddChecklistItem(checklist.id)}
                      className="flex-1 rounded-lg px-2.5 py-1.5 text-sm outline-none transition-all"
                      style={inputStyle}
                      onFocus={onInputFocus}
                      onBlur={onInputBlur}
                    />
                    <button
                      onClick={() => handleAddChecklistItem(checklist.id)}
                      className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all"
                      style={{ background: 'var(--bg-s2)', color: 'var(--text-secondary)', border: '1px solid var(--border-normal)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(99,102,241,0.15)'; e.currentTarget.style.color = '#a5b4fc'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--bg-s2)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                    >
                      Add
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add checklist form / button */}
        <div className={card.checklists?.length > 0 ? '' : 'mt-5'}>
          {showChecklistForm ? (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Checklist title…"
                value={newChecklistTitle}
                onChange={(e) => setNewChecklistTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddChecklist()}
                autoFocus
                className="flex-1 rounded-lg px-3 py-1.5 text-sm outline-none transition-all"
                style={inputStyle}
                onFocus={onInputFocus}
                onBlur={onInputBlur}
              />
              <button
                onClick={handleAddChecklist}
                className="px-3 py-1.5 rounded-lg text-sm font-semibold text-white transition-all"
                style={{ background: 'linear-gradient(135deg, #4f46e5, #0891b2)' }}
              >
                Add
              </button>
              <button
                onClick={() => { setShowChecklistForm(false); setNewChecklistTitle(''); }}
                className="text-sm px-2 transition-colors"
                style={{ color: 'var(--text-secondary)' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-primary)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; }}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowChecklistForm(true)}
              className="text-sm px-2.5 py-1 rounded-lg transition-all flex items-center gap-1"
              style={{ color: 'var(--text-muted)' }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(99,102,241,0.08)';
                e.currentTarget.style.color = '#a5b4fc';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'transparent';
                e.currentTarget.style.color = 'var(--text-muted)';
              }}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add checklist
            </button>
          )}
        </div>

        {/* ── Comments ────────────────────────────────────── */}
        <Divider />
        <div>
          <SectionLabel>
            Comments
            {card.comments?.length > 0 && (
              <span className="ml-1.5 normal-case tracking-normal font-normal" style={{ color: 'var(--text-faint)' }}>
                ({card.comments.length})
              </span>
            )}
          </SectionLabel>

          {/* Comment list */}
          {card.comments?.length > 0 && (
            <div className="space-y-3 mb-4">
              {card.comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0 mt-0.5"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
                  >
                    {comment.user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-sm font-medium" style={{ color: 'var(--text-soft)' }}>{comment.user.name}</span>
                      <span className="text-[11px] font-mono" style={{ color: 'var(--text-faint)' }}>
                        {timeAgo(comment.createdAt)}
                      </span>
                    </div>
                    <p
                      className="text-sm rounded-lg px-3 py-2 leading-relaxed"
                      style={{
                        background: 'var(--bg-s2)',
                        border: '1px solid var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {comment.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* New comment input */}
          <div className="flex gap-3 items-start">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white flex-shrink-0 mt-0.5"
              style={{ background: 'linear-gradient(135deg, #6366f1, #06b6d4)' }}
            >
              ?
            </div>
            <div className="flex-1">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddComment(); }
                }}
                placeholder="Write a comment…"
                rows={2}
                className="w-full rounded-lg px-3 py-2 text-sm outline-none resize-none transition-all"
                style={inputStyle}
                onFocus={onInputFocus}
                onBlur={onInputBlur}
              />
              {commentText.trim() && (
                <button
                  onClick={handleAddComment}
                  disabled={submittingComment}
                  className="mt-2 px-4 py-1.5 rounded-lg text-sm font-semibold text-white transition-all
                    disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ background: 'linear-gradient(135deg, #4f46e5, #0891b2)' }}
                >
                  {submittingComment ? 'Posting…' : 'Post'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60)     return 'just now';
  if (seconds < 3600)   return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400)  return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
