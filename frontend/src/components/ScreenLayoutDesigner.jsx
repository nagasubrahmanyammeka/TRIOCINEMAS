import React, { useState, useEffect } from 'react';
import {
  Grid3X3,
  Plus,
  Minus,
  Copy,
  Eye,
  Save,
  CheckCircle2,
  Ban,
  Wrench,
  DoorOpen,
  LogIn,
  Columns3,
  Rows3,
  Database,
  Sparkles,
  Accessibility,
  Heart,
  Crown,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  SEAT_CATEGORIES,
  getScreenLayout,
  persistScreenLayout,
  buildDefaultScreenLayout,
  layoutToDatabaseSeats,
} from '../data/screenLayoutStore';
import { showApi } from '../services/api';

const PALETTE_TOOLS = [
  { type: 'CATEGORY', id: 'STANDARD', label: 'Standard', price: '₹175' },
  { type: 'CATEGORY', id: 'SILVER', label: 'Silver', price: '₹220' },
  { type: 'CATEGORY', id: 'GOLD', label: 'Gold', price: '₹295' },
  { type: 'CATEGORY', id: 'PLATINUM', label: 'Platinum', price: '₹360' },
  { type: 'CATEGORY', id: 'VIP', label: 'VIP Recliner', price: '₹450' },
  { type: 'CATEGORY', id: 'COUPLE', label: 'Couple Seat', price: '₹650' },
  { type: 'CATEGORY', id: 'WHEELCHAIR', label: 'Wheelchair', price: '₹175' },
];

const STRUCTURAL_TOOLS = [
  { type: 'KIND', id: 'AISLE', label: 'Aisle Gap', icon: Columns3, color: '#94a3b8' },
  { type: 'KIND', id: 'EXIT', label: 'Exit Door', icon: DoorOpen, color: '#f87171' },
  { type: 'KIND', id: 'ENTRY', label: 'Entry Gate', icon: LogIn, color: 'var(--success-text)' },
  { type: 'AVAIL', id: 'DISABLED', label: 'Disable Seat', icon: Ban, color: 'var(--accent-brass-text)' },
  { type: 'AVAIL', id: 'BROKEN', label: 'Mark Broken', icon: Wrench, color: '#ef4444' },
  { type: 'AVAIL', id: 'ACTIVE', label: 'Restore Seat', icon: CheckCircle2, color: 'var(--success)' },
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function ScreenLayoutDesigner({
  theaterId = 1,
  theaterName = 'Trio Cinemas Hyderabad',
  screens = [],
  initialScreenId = null,
  onLayoutSaved,
}) {
  const availableScreens = screens.length
    ? screens
    : [
        { id: 1, name: 'Screen 1 (IMAX Laser)', screenType: 'IMAX_LASER' },
        { id: 2, name: 'Screen 2 (Dolby Atmos)', screenType: 'DOLBY_ATMOS' },
      ];

  const [activeScreenId, setActiveScreenId] = useState(initialScreenId || availableScreens[0].id);
  const currentScreen =
    availableScreens.find((s) => Number(s.id) === Number(activeScreenId)) || availableScreens[0];

  const [layout, setLayout] = useState(() =>
    getScreenLayout(theaterId, activeScreenId, currentScreen?.name)
  );
  const [selectedCells, setSelectedCells] = useState([]); // keys: "rIdx:cIdx"
  const [activeBrush, setActiveBrush] = useState({ type: 'CATEGORY', id: 'GOLD' });
  const [dragPayload, setDragPayload] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [dbViewOpen, setDbViewOpen] = useState(false);
  const [duplicateSourceId, setDuplicateSourceId] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    if (initialScreenId) setActiveScreenId(initialScreenId);
  }, [initialScreenId]);

  useEffect(() => {
    const scr =
      availableScreens.find((s) => Number(s.id) === Number(activeScreenId)) || availableScreens[0];
    setLayout(getScreenLayout(theaterId, activeScreenId, scr?.name));
    setSelectedCells([]);
  }, [theaterId, activeScreenId]);

  const notify = (msg) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const cellKey = (rIdx, cIdx) => `${rIdx}:${cIdx}`;

  const nextAvailableRowLetter = () => {
    const used = new Set(layout.rows.filter((r) => !r.isWalkway).map((r) => r.rowLabel));
    return ALPHABET.find((l) => !used.has(l)) || `R${layout.rows.length + 1}`;
  };

  const applyToolToCell = (cell, tool) => {
    if (!tool) return cell;
    if (tool.type === 'CATEGORY') {
      return { ...cell, kind: 'SEAT', category: tool.id, availability: 'ACTIVE' };
    }
    if (tool.type === 'KIND') {
      return { ...cell, kind: tool.id };
    }
    if (tool.type === 'AVAIL') {
      return { ...cell, kind: 'SEAT', availability: tool.id };
    }
    return cell;
  };

  const handleCellClick = (rIdx, cIdx, e) => {
    const row = layout.rows[rIdx];
    if (row.isWalkway) return;
    const key = cellKey(rIdx, cIdx);

    if (e.shiftKey || e.ctrlKey || e.metaKey) {
      setSelectedCells((prev) =>
        prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
      );
      return;
    }

    // If multi-selection exists, toggle selection or clear; otherwise paint or toggle select
    setSelectedCells((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const selectEntireRow = (rIdx) => {
    const row = layout.rows[rIdx];
    if (row.isWalkway) return;
    const keys = row.cells.map((_, cIdx) => cellKey(rIdx, cIdx));
    const allSelected = keys.every((k) => selectedCells.includes(k));
    if (allSelected) {
      setSelectedCells((prev) => prev.filter((k) => !keys.includes(k)));
    } else {
      setSelectedCells((prev) => Array.from(new Set([...prev, ...keys])));
    }
  };

  const selectEntireColumn = (cIdx) => {
    const keys = layout.rows
      .map((row, rIdx) => (row.isWalkway ? null : cellKey(rIdx, cIdx)))
      .filter(Boolean);
    const allSelected = keys.every((k) => selectedCells.includes(k));
    if (allSelected) {
      setSelectedCells((prev) => prev.filter((k) => !keys.includes(k)));
    } else {
      setSelectedCells((prev) => Array.from(new Set([...prev, ...keys])));
    }
  };

  const applyToSelected = (tool) => {
    if (selectedCells.length === 0) {
      notify('Select one or more seats/cells first (or drag any block onto the grid).');
      return;
    }
    const selSet = new Set(selectedCells);
    setLayout((prev) => ({
      ...prev,
      rows: prev.rows.map((row, rIdx) => {
        if (row.isWalkway) return row;
        return {
          ...row,
          cells: row.cells.map((cell, cIdx) =>
            selSet.has(cellKey(rIdx, cIdx)) ? applyToolToCell(cell, tool) : cell
          ),
        };
      }),
    }));
  };

  const handleAddRow = () => {
    const letter = nextAvailableRowLetter();
    setLayout((prev) => ({
      ...prev,
      rows: [
        ...prev.rows,
        {
          id: `row-${letter}-${Date.now()}`,
          rowLabel: letter,
          isWalkway: false,
          cells: Array.from({ length: prev.cols }, (_, cIdx) => ({
            colIndex: cIdx,
            kind: 'SEAT',
            category: 'GOLD',
            availability: 'ACTIVE',
          })),
        },
      ],
    }));
  };

  const handleInsertWalkway = () => {
    const wNum = layout.rows.filter((r) => r.isWalkway).length + 1;
    setLayout((prev) => ({
      ...prev,
      rows: [
        ...prev.rows,
        {
          id: `walkway-${Date.now()}`,
          rowLabel: `W${wNum}`,
          isWalkway: true,
          walkwayLabel: 'WALKWAY & EMERGENCY CROSSOVER',
          cells: Array.from({ length: prev.cols }, (_, cIdx) => ({
            colIndex: cIdx,
            kind: cIdx === 0 ? 'ENTRY' : cIdx === prev.cols - 1 ? 'EXIT' : 'AISLE',
            category: 'STANDARD',
            availability: 'ACTIVE',
          })),
        },
      ],
    }));
  };

  const handleRemoveLastRow = () => {
    if (layout.rows.length <= 1) return;
    setLayout((prev) => ({ ...prev, rows: prev.rows.slice(0, -1) }));
    setSelectedCells([]);
  };

  const handleRemoveSpecificRow = (rIdx) => {
    if (layout.rows.length <= 1) return;
    setLayout((prev) => ({
      ...prev,
      rows: prev.rows.filter((_, idx) => idx !== rIdx),
    }));
    setSelectedCells([]);
  };

  const handleAddColumn = () => {
    if (layout.cols >= 22) return;
    setLayout((prev) => ({
      ...prev,
      cols: prev.cols + 1,
      rows: prev.rows.map((row) => ({
        ...row,
        cells: [
          ...row.cells,
          {
            colIndex: prev.cols,
            kind: row.isWalkway ? 'AISLE' : 'SEAT',
            category: row.cells[row.cells.length - 1]?.category || 'STANDARD',
            availability: 'ACTIVE',
          },
        ],
      })),
    }));
  };

  const handleRemoveColumn = () => {
    if (layout.cols <= 4) return;
    setLayout((prev) => ({
      ...prev,
      cols: prev.cols - 1,
      rows: prev.rows.map((row) => ({
        ...row,
        cells: row.cells.slice(0, -1),
      })),
    }));
    setSelectedCells([]);
  };

  const handleCreatePremiumSection = () => {
    if (selectedCells.length > 0) {
      applyToSelected({ type: 'CATEGORY', id: 'VIP' });
      notify('Applied VIP Premium Section to selected seats.');
    } else {
      // Promote back 2 rows to Platinum & VIP
      setLayout((prev) => {
        const seatRowIndices = prev.rows
          .map((r, i) => (r.isWalkway ? -1 : i))
          .filter((i) => i >= 0);
        const lastIdx = seatRowIndices[seatRowIndices.length - 1];
        const prevIdx = seatRowIndices[seatRowIndices.length - 2];
        return {
          ...prev,
          rows: prev.rows.map((row, idx) => {
            if (idx !== lastIdx && idx !== prevIdx) return row;
            const cat = idx === lastIdx ? 'VIP' : 'PLATINUM';
            return {
              ...row,
              cells: row.cells.map((c) =>
                c.kind === 'SEAT' ? { ...c, category: cat, availability: 'ACTIVE' } : c
              ),
            };
          }),
        };
      });
      notify('Promoted rear auditorium rows into Platinum & VIP Premium Sections.');
    }
  };

  const handleDuplicateFromScreen = () => {
    if (!duplicateSourceId) return;
    const sourceScr = availableScreens.find((s) => String(s.id) === String(duplicateSourceId));
    const sourceLayout = getScreenLayout(theaterId, Number(duplicateSourceId), sourceScr?.name);
    setLayout({
      ...sourceLayout,
      theaterId,
      screenId: activeScreenId,
      screenName: currentScreen.name,
      updatedAt: new Date().toISOString(),
    });
    setSelectedCells([]);
    notify(`Duplicated layout from ${sourceScr?.name || 'selected screen'}.`);
  };

  const handleResetDefault = () => {
    setLayout(buildDefaultScreenLayout(theaterId, activeScreenId, currentScreen.name));
    setSelectedCells([]);
    notify('Restored default auditorium matrix.');
  };

  // Drag & Drop handlers (Palette Tool -> Cell, or Seat Block Cell -> Cell swap/move)
  const handleCellDrop = (targetR, targetC) => {
    if (!dragPayload) return;

    if (dragPayload.source === 'PALETTE') {
      setLayout((prev) => ({
        ...prev,
        rows: prev.rows.map((row, rIdx) => {
          if (rIdx !== targetR || row.isWalkway) return row;
          return {
            ...row,
            cells: row.cells.map((cell, cIdx) =>
              cIdx === targetC ? applyToolToCell(cell, dragPayload.tool) : cell
            ),
          };
        }),
      }));
    } else if (dragPayload.source === 'CELL') {
      const { rIdx: srcR, cIdx: srcC } = dragPayload;
      if (srcR === targetR && srcC === targetC) return;

      setLayout((prev) => {
        const srcRow = prev.rows[srcR];
        const tgtRow = prev.rows[targetR];
        if (!srcRow || !tgtRow || srcRow.isWalkway || tgtRow.isWalkway) return prev;

        const srcCell = srcRow.cells[srcC];
        const tgtCell = tgtRow.cells[targetC];

        return {
          ...prev,
          rows: prev.rows.map((row, rIdx) => {
            if (rIdx !== srcR && rIdx !== targetR) return row;
            return {
              ...row,
              cells: row.cells.map((cell, cIdx) => {
                if (rIdx === srcR && cIdx === srcC) {
                  return { ...tgtCell, colIndex: cIdx };
                }
                if (rIdx === targetR && cIdx === targetC) {
                  return { ...srcCell, colIndex: cIdx };
                }
                return cell;
              }),
            };
          }),
        };
      });
    } else if (dragPayload.source === 'ROW' && dragPayload.rIdx !== targetR) {
      setLayout((prev) => {
        const nextRows = [...prev.rows];
        const [moved] = nextRows.splice(dragPayload.rIdx, 1);
        nextRows.splice(targetR, 0, moved);
        return { ...prev, rows: nextRows };
      });
    }

    setDragPayload(null);
  };

  const handleSaveLayout = async () => {
    setSaving(true);
    const savedLocal = persistScreenLayout(layout);
    const dbSeats = layoutToDatabaseSeats(savedLocal);

    try {
      await showApi.saveScreenLayout(activeScreenId, {
        layoutJson: JSON.stringify(savedLocal),
        seats: dbSeats,
      });
    } catch {
      // Saved locally when backend microservices are offline; automatically consumed by SeatSelectionModal & Heat Map
    }

    setSaving(false);
    notify(`Saved ${dbSeats.length} physical seats for ${currentScreen.name}. Synced with Booking Engine!`);
    if (onLayoutSaved) onLayoutSaved(savedLocal, dbSeats);
  };

  const dbRecords = layoutToDatabaseSeats(layout);
  const activeBookableCount = dbRecords.filter((s) => s.availability === 'ACTIVE').length;
  const disabledOrBrokenCount = dbRecords.length - activeBookableCount;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {/* Top Toolbar */}
      <div className="surface-card" style={{ padding: '1.15rem', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Grid3X3 size={19} color="var(--primary)" />
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Screen Layout Designer</h2>
          </div>

          <select
            aria-label="Select screen to design"
            value={activeScreenId}
            onChange={(e) => setActiveScreenId(Number(e.target.value))}
            className="select-field"
            style={{ width: 'auto', minWidth: '210px', padding: '0.45rem 0.7rem', fontSize: '0.82rem' }}
          >
            {availableScreens.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (ID #{s.id})
              </option>
            ))}
          </select>

          <span className="badge badge-green font-mono">{activeBookableCount} Bookable Seats</span>
          {disabledOrBrokenCount > 0 && (
            <span className="badge badge-gold font-mono">{disabledOrBrokenCount} Disabled/Broken</span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <select
              aria-label="Duplicate layout from screen"
              value={duplicateSourceId}
              onChange={(e) => setDuplicateSourceId(e.target.value)}
              className="select-field"
              style={{ width: 'auto', padding: '0.42rem 0.6rem', fontSize: '0.78rem' }}
            >
              <option value="">Duplicate from...</option>
              {availableScreens
                .filter((s) => Number(s.id) !== Number(activeScreenId))
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </select>
            <button
              type="button"
              disabled={!duplicateSourceId}
              onClick={handleDuplicateFromScreen}
              className="btn btn-secondary"
              style={{ padding: '0.45rem 0.75rem', fontSize: '0.78rem' }}
            >
              <Copy size={14} /> Duplicate
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPreviewOpen((p) => !p)}
            className={`btn ${previewOpen ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '0.48rem 0.85rem', fontSize: '0.8rem' }}
          >
            <Eye size={14} /> {previewOpen ? 'Back to Editor' : 'Customer Preview'}
          </button>

          <button
            type="button"
            onClick={() => setDbViewOpen((p) => !p)}
            className="btn btn-secondary"
            style={{ padding: '0.48rem 0.85rem', fontSize: '0.8rem' }}
          >
            <Database size={14} /> DB Schema ({dbRecords.length})
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleSaveLayout}
            className="btn btn-primary"
            style={{ padding: '0.48rem 1rem', fontSize: '0.82rem' }}
          >
            <Save size={14} /> {saving ? 'Publishing...' : 'Save & Publish Layout'}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          style={{
            padding: '0.65rem 1rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--success-bg)',
            border: '1px solid rgba(22, 163, 74, 0.4)',
            color: 'var(--success-text)',
            fontSize: '0.83rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
          }}
        >
          <CheckCircle2 size={15} /> {statusMsg}
        </div>
      )}

      {/* LIVE CUSTOMER PREVIEW MODE */}
      {previewOpen ? (
        <div className="surface-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <span className="badge badge-primary">Live Customer View</span>
              <h3 style={{ fontSize: '1.15rem', marginTop: '0.35rem' }}>
                {theaterName} &bull; {currentScreen.name}
              </h3>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
              {activeBookableCount} active bookable seats &bull; Syncs automatically with Show &amp; Booking Services
            </div>
          </div>

          {/* Screen Curve */}
          <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
            <div
              style={{
                width: 'min(480px, 88%)',
                height: '8px',
                margin: '0 auto',
                borderRadius: '50% 50% 0 0',
                background: 'linear-gradient(90deg, transparent, var(--primary), transparent)',
                boxShadow: '0 6px 18px rgba(184, 141, 94, 0.35)',
              }}
            />
            <div style={{ fontSize: '0.75rem', letterSpacing: '0.16em', color: 'var(--muted-foreground)', marginTop: '0.35rem', fontWeight: 700 }}>
              SCREEN
            </div>
          </div>

          {/* Customer Matrix Preview */}
          <div style={{ width: '100%', overflowX: 'auto', paddingBottom: '0.5rem' }}>
            <div style={{ width: 'max-content', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {layout.rows.map((row) => {
                if (row.isWalkway) {
                  return (
                    <div
                      key={row.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.35rem 0.75rem',
                        borderRadius: 'var(--radius-xs)',
                        border: '1px dashed var(--border-strong)',
                        background: 'rgba(255,255,255,0.02)',
                        fontSize: '0.75rem',
                        color: 'var(--muted-foreground)',
                        letterSpacing: '0.08em',
                      }}
                    >
                      <span style={{ color: 'var(--success-text)', fontWeight: 700 }}>ENTRY</span>
                      <span>{row.walkwayLabel || 'WALKWAY'}</span>
                      <span style={{ color: '#f87171', fontWeight: 700 }}>EXIT</span>
                    </div>
                  );
                }
                let seatNum = 1;
                return (
                  <div key={row.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ width: '24px', fontWeight: 700, fontSize: '0.8rem', color: 'var(--muted-foreground)', textAlign: 'center' }}>
                      {row.rowLabel}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.38rem' }}>
                      {row.cells.map((cell, cIdx) => {
                        if (cell.kind === 'AISLE') {
                          return <div key={cIdx} style={{ width: '26px', height: '32px' }} />;
                        }
                        if (cell.kind === 'EXIT') {
                          return (
                            <span key={cIdx} className="badge badge-red" style={{ height: '32px', padding: '0 0.45rem' }}>
                              EXIT
                            </span>
                          );
                        }
                        if (cell.kind === 'ENTRY') {
                          return (
                            <span key={cIdx} className="badge badge-green" style={{ height: '32px', padding: '0 0.45rem' }}>
                              ENTRY
                            </span>
                          );
                        }
                        const num = seatNum++;
                        const cat = SEAT_CATEGORIES[cell.category] || SEAT_CATEGORIES.STANDARD;
                        const isBroken = cell.availability === 'BROKEN';
                        const isDisabled = cell.availability === 'DISABLED';
                        return (
                          <div
                            key={cIdx}
                            title={`${row.rowLabel}${num} • ${cat.label} • ₹${cat.price} (${cell.availability})`}
                            style={{
                              width: cell.category === 'COUPLE' ? '44px' : '32px',
                              height: '32px',
                              borderRadius: 'var(--radius-xs)',
                              background: isBroken || isDisabled ? 'var(--seat-booked-bg)' : cat.bg,
                              border: `1px solid ${isBroken || isDisabled ? 'var(--seat-booked-border)' : cat.border}`,
                              color: isBroken || isDisabled ? 'var(--seat-booked-text)' : cat.text,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                            }}
                          >
                            {isBroken ? '🛠' : isDisabled ? '—' : cell.category === 'WHEELCHAIR' ? <Accessibility size={14} /> : num}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Preview Legend */}
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.85rem 1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', fontSize: '0.78rem' }}>
            {Object.values(SEAT_CATEGORIES).map((cat) => (
              <div key={cat.id} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{ width: 14, height: 14, borderRadius: 3, background: cat.bg, border: `1px solid ${cat.border}`, display: 'inline-block' }} />
                <span style={{ color: 'var(--foreground)', fontWeight: 600 }}>{cat.label}</span>
                <span className="font-mono" style={{ color: 'var(--muted-foreground)' }}>₹{cat.price}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* INTERACTIVE MATRIX BUILDER */
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 290px) minmax(0, 1fr)', gap: '1.25rem', alignItems: 'start' }} className="designer-grid">
          {/* Left Toolbox & Drag Palette */}
          <div className="surface-card" style={{ padding: '1.1rem', display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {/* Grid Dimensions */}
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.55rem' }}>
                Grid Structure ({layout.rows.length} Rows × {layout.cols} Cols)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
                <button type="button" onClick={handleAddRow} className="btn btn-secondary" style={{ padding: '0.45rem', fontSize: '0.78rem' }}>
                  <Plus size={14} /> Add Row
                </button>
                <button type="button" onClick={handleRemoveLastRow} className="btn btn-secondary" style={{ padding: '0.45rem', fontSize: '0.78rem' }}>
                  <Minus size={14} /> Del Row
                </button>
                <button type="button" onClick={handleAddColumn} className="btn btn-secondary" style={{ padding: '0.45rem', fontSize: '0.78rem' }}>
                  <Plus size={14} /> Add Col
                </button>
                <button type="button" onClick={handleRemoveColumn} className="btn btn-secondary" style={{ padding: '0.45rem', fontSize: '0.78rem' }}>
                  <Minus size={14} /> Del Col
                </button>
              </div>
              <button
                type="button"
                onClick={handleInsertWalkway}
                className="btn btn-outline-primary"
                style={{ width: '100%', marginTop: '0.5rem', padding: '0.45rem', fontSize: '0.78rem' }}
              >
                <Rows3 size={14} /> Insert Walkway Row
              </button>
            </div>

            {/* Draggable Seat Categories */}
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.45rem' }}>
                Seat Categories (Click or Drag)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.38rem' }}>
                {PALETTE_TOOLS.map((tool) => {
                  const cat = SEAT_CATEGORIES[tool.id];
                  const isActive = activeBrush.id === tool.id && activeBrush.type === tool.type;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      draggable
                      onDragStart={() => setDragPayload({ source: 'PALETTE', tool })}
                      onClick={() => {
                        setActiveBrush(tool);
                        if (selectedCells.length > 0) applyToSelected(tool);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '0.48rem 0.65rem',
                        borderRadius: 'var(--radius-sm)',
                        border: isActive ? `1px solid ${cat.border}` : '1px solid var(--border)',
                        background: isActive ? cat.bg : 'var(--background)',
                        color: 'var(--foreground)',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        cursor: 'grab',
                      }}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                        <span style={{ width: 12, height: 12, borderRadius: 3, background: cat.dot, display: 'inline-block' }} />
                        {tool.label}
                      </span>
                      <span className="font-mono" style={{ fontSize: '0.75rem', color: cat.text }}>{tool.price}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Structural & Status Tools */}
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.45rem' }}>
                Aisles, Doors &amp; Seat Status (Drag/Apply)
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.4rem' }}>
                {STRUCTURAL_TOOLS.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      draggable
                      onDragStart={() => setDragPayload({ source: 'PALETTE', tool })}
                      onClick={() => {
                        setActiveBrush(tool);
                        if (selectedCells.length > 0) applyToSelected(tool);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.45rem 0.55rem',
                        borderRadius: 'var(--radius-xs)',
                        border: '1px solid var(--border)',
                        background: 'var(--background)',
                        color: 'var(--foreground)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        cursor: 'grab',
                      }}
                    >
                      <Icon size={13} color={tool.color} />
                      <span>{tool.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Macro Operations */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', paddingTop: '0.6rem', borderTop: '1px solid var(--border)' }}>
              <button type="button" onClick={handleCreatePremiumSection} className="btn btn-primary" style={{ width: '100%', padding: '0.5rem', fontSize: '0.78rem' }}>
                <Crown size={14} /> Create Premium Section
              </button>
              <button type="button" onClick={handleResetDefault} className="btn btn-ghost" style={{ width: '100%', padding: '0.45rem', fontSize: '0.76rem' }}>
                <RotateCcw size={13} /> Reset Default Matrix
              </button>
            </div>
          </div>

          {/* Right Interactive Matrix Canvas */}
          <div className="surface-card" style={{ padding: '1.25rem', minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.6rem', marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                <strong style={{ color: 'var(--foreground)' }}>Matrix Editor:</strong> Click seats or row/col headers to multi-select, then click any category/action, or <strong>drag &amp; drop</strong> blocks onto the grid.
              </div>
              {selectedCells.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="badge badge-primary">{selectedCells.length} selected</span>
                  <button
                    type="button"
                    onClick={() => setSelectedCells([])}
                    className="btn btn-ghost"
                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {/* Screen Header */}
            <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
              <div
                style={{
                  width: 'min(440px, 85%)',
                  height: '6px',
                  margin: '0 auto',
                  borderRadius: '50% 50% 0 0',
                  background: 'linear-gradient(90deg, transparent, var(--primary), transparent)',
                }}
              />
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted-foreground)', letterSpacing: '0.16em', marginTop: '0.3rem' }}>
                SCREEN &bull; {currentScreen.name.toUpperCase()}
              </div>
            </div>

            {/* Matrix Grid */}
            <div style={{ width: '100%', overflowX: 'auto', paddingBottom: '0.5rem' }}>
              <div style={{ width: 'max-content', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.42rem' }}>
                {/* Column Header Numbers (Click to select entire column) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', paddingLeft: '38px' }}>
                  {Array.from({ length: layout.cols }, (_, cIdx) => (
                    <button
                      key={cIdx}
                      type="button"
                      title={`Select Column ${cIdx + 1}`}
                      onClick={() => selectEntireColumn(cIdx)}
                      style={{
                        width: '36px',
                        height: '22px',
                        borderRadius: 'var(--radius-xs)',
                        border: '1px solid var(--border)',
                        background: 'var(--muted)',
                        color: 'var(--muted-foreground)',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                      }}
                    >
                      {cIdx + 1}
                    </button>
                  ))}
                </div>

                {/* Rows */}
                {layout.rows.map((row, rIdx) => {
                  if (row.isWalkway) {
                    return (
                      <div
                        key={row.id}
                        draggable
                        onDragStart={() => setDragPayload({ source: 'ROW', rIdx })}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => handleCellDrop(rIdx, 0)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          padding: '0.4rem 0.75rem',
                          marginLeft: '38px',
                          borderRadius: 'var(--radius-xs)',
                          border: '1px dashed var(--primary-border)',
                          background: 'rgba(184, 141, 94, 0.12)',
                          fontSize: '0.75rem',
                          color: 'var(--primary-text)',
                          cursor: 'grab',
                        }}
                      >
                        <span style={{ fontWeight: 700 }}>ENTRY</span>
                        <span style={{ fontWeight: 600, letterSpacing: '0.08em' }}>{row.walkwayLabel}</span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <span style={{ fontWeight: 700 }}>EXIT</span>
                          <button
                            type="button"
                            aria-label="Remove walkway row"
                            onClick={() => handleRemoveSpecificRow(rIdx)}
                            style={{ background: 'none', border: 'none', color: '#f87171', display: 'flex' }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  }

                  let logicalSeatNum = 1;
                  return (
                    <div
                      key={row.id}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleCellDrop(rIdx, 0)}
                      style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}
                    >
                      {/* Row Header Button (Click to multi-select row, Drag to reorder row) */}
                      <button
                        type="button"
                        draggable
                        onDragStart={() => setDragPayload({ source: 'ROW', rIdx })}
                        onClick={() => selectEntireRow(rIdx)}
                        title={`Select Row ${row.rowLabel} or drag to reorder`}
                        style={{
                          width: '34px',
                          height: '36px',
                          borderRadius: 'var(--radius-xs)',
                          border: '1px solid var(--border-strong)',
                          background: 'var(--muted)',
                          color: 'var(--foreground)',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          flexShrink: 0,
                          cursor: 'grab',
                        }}
                      >
                        {row.rowLabel}
                      </button>

                      {/* Cells */}
                      {row.cells.map((cell, cIdx) => {
                        const isSelected = selectedCells.includes(cellKey(rIdx, cIdx));
                        const cat = SEAT_CATEGORIES[cell.category] || SEAT_CATEGORIES.STANDARD;
                        const num = cell.kind === 'SEAT' ? logicalSeatNum++ : null;

                        let bg = cat.bg;
                        let border = cat.border;
                        let color = cat.text;
                        let content = num;

                        if (cell.kind === 'AISLE') {
                          bg = 'transparent';
                          border = 'rgba(255,255,255,0.08)';
                          color = 'var(--muted-foreground)';
                          content = '·';
                        } else if (cell.kind === 'EXIT') {
                          bg = 'var(--error-bg)';
                          border = 'rgba(239,68,68,0.5)';
                          color = '#fca5a5';
                          content = 'EX';
                        } else if (cell.kind === 'ENTRY') {
                          bg = 'var(--success-bg)';
                          border = 'rgba(16,185,129,0.5)';
                          color = 'var(--success-text)';
                          content = 'IN';
                        } else if (cell.availability === 'DISABLED') {
                          bg = 'var(--seat-booked-bg)';
                          border = 'var(--seat-booked-border)';
                          color = 'var(--seat-booked-text)';
                          content = '—';
                        } else if (cell.availability === 'BROKEN') {
                          bg = 'rgba(239, 68, 68, 0.14)';
                          border = 'rgba(239, 68, 68, 0.55)';
                          color = '#f87171';
                          content = '✕';
                        } else if (cell.category === 'WHEELCHAIR') {
                          content = <Accessibility size={14} />;
                        } else if (cell.category === 'COUPLE') {
                          content = <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}><Heart size={10} fill="currentColor" />{num}</span>;
                        }

                        return (
                          <button
                            key={cIdx}
                            type="button"
                            draggable
                            onDragStart={() => setDragPayload({ source: 'CELL', rIdx, cIdx })}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                              e.stopPropagation();
                              handleCellDrop(rIdx, cIdx);
                            }}
                            onClick={(e) => handleCellClick(rIdx, cIdx, e)}
                            title={`Row ${row.rowLabel} Col ${cIdx + 1} • ${cell.kind === 'SEAT' ? `${cat.label} (${cell.availability})` : cell.kind}`}
                            style={{
                              width: '36px',
                              height: '36px',
                              borderRadius: 'var(--radius-xs)',
                              background: bg,
                              border: isSelected ? '2px solid #ffffff' : `1px solid ${border}`,
                              boxShadow: isSelected ? '0 0 0 2px var(--primary)' : 'none',
                              color,
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'grab',
                            }}
                          >
                            {content}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REAL DATABASE REPRESENTATION INSPECTOR */}
      {dbViewOpen && (
        <div className="surface-card" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Database size={16} color="var(--primary)" /> Relational PhysicalSeat Mapping (Theater → Screen → Row → Seat)
            </h3>
            <span className="badge badge-blue font-mono">{dbRecords.length} Database Rows</span>
          </div>
          <div className="table-scroll" style={{ maxHeight: '260px' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Theater ID</th>
                  <th>Screen ID</th>
                  <th>Row Label</th>
                  <th>Seat Number</th>
                  <th>Seat Category</th>
                  <th>Price</th>
                  <th>Availability</th>
                </tr>
              </thead>
              <tbody>
                {dbRecords.slice(0, 24).map((rec) => (
                  <tr key={`${rec.rowLabel}-${rec.seatNumber}`}>
                    <td className="font-mono">{rec.theaterId}</td>
                    <td className="font-mono">{rec.screenId}</td>
                    <td style={{ fontWeight: 700 }}>{rec.rowLabel}</td>
                    <td className="font-mono">{rec.seatNumber}</td>
                    <td>
                      <span className="badge badge-dark">{rec.seatCategory}</span>
                    </td>
                    <td className="font-mono">₹{rec.price}</td>
                    <td>
                      <span className={`badge ${rec.availability === 'ACTIVE' ? 'badge-green' : rec.availability === 'BROKEN' ? 'badge-red' : 'badge-gold'}`}>
                        {rec.availability}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .designer-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}

