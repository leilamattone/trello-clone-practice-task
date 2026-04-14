import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Header from '../components/Header.jsx';
import * as boardsApi from '../api/boards.js';

const PRESET_COLORS = [
  '#4f46e5', // indigo
  '#0891b2', // cyan
  '#059669', // emerald
  '#d97706', // amber
  '#dc2626', // red
  '#7c3aed', // violet
];

export default function BoardsPage() {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBoards();
  }, []);

  async function fetchBoards() {
    try {
      const boards = await boardsApi.getBoards();
      setBoards(boards);
    } catch {
      toast.error('Failed to load boards');
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateBoard(e) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const board = await boardsApi.createBoard({ title: newTitle.trim(), color: newColor });
      setBoards((prev) => [...prev, board]);
      setNewTitle('');
      setNewColor(PRESET_COLORS[0]);
      setShowForm(false);
      toast.success('Board created');
    } catch {
      toast.error('Failed to create board');
    }
  }

  async function handleDeleteBoard(e, boardId, boardTitle) {
    e.stopPropagation();
    if (!window.confirm(`Delete board "${boardTitle}"? This cannot be undone.`)) return;
    try {
      await boardsApi.deleteBoard(boardId);
      setBoards((prev) => prev.filter((b) => b.id !== boardId));
      toast.success('Board deleted');
    } catch {
      toast.error('Failed to delete board');
    }
  }

  return (
    <div
      className="min-h-screen relative"
      style={{
        backgroundColor: 'var(--bg-base)',
        backgroundImage:
          'radial-gradient(ellipse at 15% 25%, var(--glow-1) 0%, transparent 45%), radial-gradient(ellipse at 85% 75%, var(--glow-2) 0%, transparent 45%)',
      }}
    >
      <div className="dot-grid absolute inset-0 opacity-30 pointer-events-none" />
      <Header />

      <main className="relative pt-12">
        <div className="max-w-5xl mx-auto px-6 py-10">
          {/* Page header */}
          <div className="mb-9 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-semibold text-[#6366f1] uppercase tracking-[0.15em] mb-1.5 font-mono">
                Workspace
              </p>
              <h1 className="text-2xl font-bold font-display gradient-text">Your Boards</h1>
              <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                Select a board to get started
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <div
                className="w-8 h-8 rounded-full border-2 border-transparent animate-spin"
                style={{ borderTopColor: '#6366f1', borderRightColor: 'rgba(99,102,241,0.3)' }}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {boards.map((board) => {
                const color = board.color || PRESET_COLORS[0];
                return (
                  <div
                    key={board.id}
                    onClick={() => navigate(`/boards/${board.id}`)}
                    className="relative group rounded-xl h-36 cursor-pointer overflow-hidden
                      transition-all duration-200 hover:-translate-y-0.5"
                    style={{
                      background: `linear-gradient(160deg, ${color}dd 0%, ${color}88 100%)`,
                      border: '1px solid rgba(255,255,255,0.1)',
                      boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = `0 6px 28px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.18), 0 0 20px ${color}40`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.3)';
                    }}
                  >
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/55" />

                    {/* Sheen on hover */}
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300
                      bg-gradient-to-br from-white/10 to-transparent" />

                    {/* Delete button */}
                    <button
                      onClick={(e) => handleDeleteBoard(e, board.id, board.title)}
                      className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100
                        bg-black/30 hover:bg-black/50 text-white/80 hover:text-white
                        rounded-lg p-1.5 transition-all backdrop-blur-sm"
                      title="Delete board"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>

                    {/* Content */}
                    <div className="relative z-10 flex flex-col h-full">
                      <div className="px-4 pt-4 pr-10 flex-1">
                        <h3 className="text-white font-bold text-sm leading-snug drop-shadow-sm">{board.title}</h3>
                      </div>

                      {/* Stats strip */}
                      {(() => {
                        const s = board.stats ?? { listCount: 0, totalCards: 0, overdue: 0, dueSoon: 0 };
                        return (
                          <div
                            className="px-4 py-2 flex items-center gap-2 text-[11px] text-white/55 font-medium overflow-hidden whitespace-nowrap"
                            style={{ background: 'rgba(0,0,0,0.3)', borderTop: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(4px)' }}
                          >
                            <span>{s.listCount} {s.listCount === 1 ? 'list' : 'lists'}</span>
                            <span className="text-white/20">·</span>
                            <span>{s.totalCards} {s.totalCards === 1 ? 'card' : 'cards'}</span>
                            {s.overdue > 0 && (
                              <>
                                <span className="text-white/20">·</span>
                                <span className="flex items-center gap-1 text-red-300">
                                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block flex-shrink-0" />
                                  {s.overdue} overdue
                                </span>
                              </>
                            )}
                            {s.dueSoon > 0 && (
                              <>
                                <span className="text-white/20">·</span>
                                <span className="flex items-center gap-1 text-amber-300">
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block flex-shrink-0" />
                                  {s.dueSoon} due soon
                                </span>
                              </>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                );
              })}

              {/* Create new board */}
              {showForm ? (
                <div
                  className="rounded-xl p-4"
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-normal)',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                  }}
                >
                  <form onSubmit={handleCreateBoard}>
                    <input
                      type="text"
                      placeholder="Board title"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      autoFocus
                      className="w-full rounded-lg px-3 py-2 text-sm mb-3 outline-none transition-all"
                      style={{
                        background: 'var(--input-bg)',
                        border: '1px solid var(--border-normal)',
                        color: 'var(--text-primary)',
                      }}
                      onFocus={(e) => {
                        e.target.style.border = '1px solid rgba(99,102,241,0.5)';
                        e.target.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.1)';
                      }}
                      onBlur={(e) => {
                        e.target.style.border = '1px solid var(--border-normal)';
                        e.target.style.boxShadow = 'none';
                      }}
                    />

                    {/* Color swatches */}
                    <div className="flex gap-2 mb-3">
                      {PRESET_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setNewColor(color)}
                          className={`w-6 h-6 rounded-md transition-all duration-150 ${
                            newColor === color
                              ? 'scale-125 ring-2 ring-offset-2 ring-white/60'
                              : 'opacity-60 hover:opacity-90 hover:scale-110'
                          }`}
                          style={{
                            backgroundColor: color,
                            ringOffsetColor: 'var(--bg-surface)',
                          }}
                        />
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-4 py-1.5 rounded-lg text-sm font-semibold text-white transition-all"
                        style={{ background: 'linear-gradient(135deg, #4f46e5, #0891b2)' }}
                      >
                        Create
                      </button>
                      <button
                        type="button"
                        onClick={() => { setShowForm(false); setNewTitle(''); }}
                        className="px-2 text-sm transition-colors"
                        style={{ color: 'var(--text-muted)' }}
                        onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-muted)'; }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div
                  onClick={() => setShowForm(true)}
                  className="rounded-xl h-36 cursor-pointer transition-all duration-200 flex items-center justify-center group
                    hover:-translate-y-0.5"
                  style={{
                    border: '1px dashed var(--border-normal)',
                    background: 'var(--drag-over-bg)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.border = '1px dashed rgba(99,102,241,0.45)';
                    e.currentTarget.style.background = 'rgba(99,102,241,0.06)';
                    e.currentTarget.style.boxShadow = '0 0 20px rgba(99,102,241,0.08)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.border = '1px dashed var(--border-normal)';
                    e.currentTarget.style.background = 'var(--drag-over-bg)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <span
                    className="font-medium text-sm flex items-center gap-1.5 transition-colors group-hover:text-indigo-400"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    New board
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
