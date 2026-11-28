// Shared Screen Layout Designer Store & Database Mapping Engine
// Maps Theater -> Screen -> Row -> Seat directly into both relational PhysicalSeat records
// and rich matrix layout metadata for Customer Seat Selection & Manager Heat Map Analytics.

export const SEAT_CATEGORIES = {
  STANDARD: {
    id: 'STANDARD',
    label: 'Standard',
    short: 'STD',
    price: 175,
    bg: 'rgba(100, 116, 139, 0.16)',
    border: 'rgba(148, 163, 184, 0.45)',
    text: '#cbd5e1',
    dot: '#94a3b8',
  },
  SILVER: {
    id: 'SILVER',
    label: 'Silver',
    short: 'SLV',
    price: 220,
    bg: 'rgba(148, 163, 184, 0.18)',
    border: 'rgba(148, 163, 184, 0.6)',
    text: '#e2e8f0',
    dot: '#94a3b8',
  },
  GOLD: {
    id: 'GOLD',
    label: 'Gold',
    short: 'GLD',
    price: 295,
    bg: 'rgba(184, 141, 94, 0.18)',
    border: 'rgba(184, 141, 94, 0.65)',
    text: '#d8b78e',
    dot: '#b88d5e',
  },
  PLATINUM: {
    id: 'PLATINUM',
    label: 'Platinum',
    short: 'PLT',
    price: 360,
    bg: 'rgba(203, 213, 225, 0.16)',
    border: 'rgba(203, 213, 225, 0.65)',
    text: '#f1f5f9',
    dot: '#cbd5e1',
  },
  VIP: {
    id: 'VIP',
    label: 'VIP',
    short: 'VIP',
    price: 450,
    bg: 'rgba(232, 222, 200, 0.18)',
    border: 'rgba(232, 222, 200, 0.72)',
    text: '#e8dec8',
    dot: '#e8dec8',
  },
  COUPLE: {
    id: 'COUPLE',
    label: 'Couple Seat',
    short: 'CPL',
    price: 650,
    bg: 'rgba(158, 117, 86, 0.22)',
    border: 'rgba(216, 183, 142, 0.62)',
    text: '#d8b78e',
    dot: '#9e7556',
  },
  WHEELCHAIR: {
    id: 'WHEELCHAIR',
    label: 'Wheelchair',
    short: 'ACC',
    price: 175,
    bg: 'rgba(212, 196, 161, 0.16)',
    border: 'rgba(232, 222, 200, 0.55)',
    text: '#e8dec8',
    dot: '#d4c4a1',
  },
};

export const CELL_KINDS = {
  SEAT: 'SEAT',
  AISLE: 'AISLE',
  EXIT: 'EXIT',
  ENTRY: 'ENTRY',
};

export const SEAT_AVAILABILITY = {
  ACTIVE: 'ACTIVE',
  DISABLED: 'DISABLED',
  BROKEN: 'BROKEN',
};

const STORAGE_KEY = 'trio_screen_layouts_v1';

export function buildDefaultScreenLayout(theaterId = 1, screenId = 1, screenName = 'Screen 1 (IMAX Laser)') {
  const rowsSpec = [
    { rowLabel: 'A', category: 'STANDARD', isWalkway: false },
    { rowLabel: 'B', category: 'SILVER', isWalkway: false },
    { rowLabel: 'C', category: 'GOLD', isWalkway: false },
    { rowLabel: 'W1', category: 'WALKWAY', isWalkway: true, label: 'MAIN CROSSOVER WALKWAY' },
    { rowLabel: 'D', category: 'PLATINUM', isWalkway: false },
    { rowLabel: 'E', category: 'VIP', isWalkway: false },
  ];

  const cols = 10;
  const rows = rowsSpec.map((r) => {
    if (r.isWalkway) {
      return {
        id: `row-${r.rowLabel}`,
        rowLabel: r.rowLabel,
        isWalkway: true,
        walkwayLabel: r.label,
        cells: Array.from({ length: cols }, (_, cIdx) => ({
          colIndex: cIdx,
          kind: cIdx === 0 ? 'ENTRY' : cIdx === cols - 1 ? 'EXIT' : 'AISLE',
          category: 'STANDARD',
          availability: 'ACTIVE',
        })),
      };
    }

    const cells = Array.from({ length: cols }, (_, cIdx) => {
      // Create a center aisle at column index 5 (between seat 5 and 6)
      if (cIdx === 4 && (r.rowLabel === 'A' || r.rowLabel === 'B' || r.rowLabel === 'C' || r.rowLabel === 'D' || r.rowLabel === 'E')) {
        return {
          colIndex: cIdx,
          kind: 'AISLE',
          category: r.category,
          availability: 'ACTIVE',
        };
      }

      // Wheelchair accessible spots on Row A edges
      if (r.rowLabel === 'A' && (cIdx === 0 || cIdx === cols - 1)) {
        return {
          colIndex: cIdx,
          kind: 'SEAT',
          category: 'WHEELCHAIR',
          availability: 'ACTIVE',
        };
      }

      // Couple seats in center of Row E (VIP back row)
      if (r.rowLabel === 'E' && (cIdx === 6 || cIdx === 7)) {
        return {
          colIndex: cIdx,
          kind: 'SEAT',
          category: 'COUPLE',
          availability: 'ACTIVE',
        };
      }

      return {
        colIndex: cIdx,
        kind: 'SEAT',
        category: r.category,
        availability: 'ACTIVE',
      };
    });

    return {
      id: `row-${r.rowLabel}`,
      rowLabel: r.rowLabel,
      isWalkway: false,
      cells,
    };
  });

  return {
    theaterId: Number(theaterId),
    screenId: Number(screenId),
    screenName,
    cols,
    updatedAt: new Date().toISOString(),
    rows,
  };
}

export function loadAllSavedLayouts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getScreenLayout(theaterId = 1, screenId = 1, screenName = 'Screen 1 (IMAX Laser)') {
  const all = loadAllSavedLayouts();
  const key = `${theaterId}:${screenId}`;
  if (all[key]) return all[key];
  return buildDefaultScreenLayout(theaterId, screenId, screenName);
}

export function persistScreenLayout(layout) {
  const all = loadAllSavedLayouts();
  const key = `${layout.theaterId}:${layout.screenId}`;
  const updated = {
    ...layout,
    updatedAt: new Date().toISOString(),
  };
  all[key] = updated;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // ignore quota issues
  }
  return updated;
}

/**
 * Converts matrix layout into flat relational database records:
 * Theater ID -> Screen ID -> Row Label -> Seat Number -> Seat Category -> Availability
 */
export function layoutToDatabaseSeats(layout) {
  if (!layout || !Array.isArray(layout.rows)) return [];
  const records = [];
  let seatId = 1;

  layout.rows.forEach((row) => {
    if (row.isWalkway) return;
    let seatNum = 1;
    row.cells.forEach((cell) => {
      if (cell.kind !== 'SEAT') return;
      const cat = SEAT_CATEGORIES[cell.category] || SEAT_CATEGORIES.STANDARD;
      records.push({
        id: seatId,
        seatId,
        theaterId: layout.theaterId,
        screenId: layout.screenId,
        rowLabel: row.rowLabel,
        seatRow: row.rowLabel,
        seatNumber: seatNum,
        seatCategory: cat.id,
        seatType: cat.id,
        price: cat.price,
        availability: cell.availability || 'ACTIVE',
        colIndex: cell.colIndex,
      });
      seatId++;
      seatNum++;
    });
  });

  return records;
}

/**
 * Resolves the active screen layout for a customer show and injects realistic held/booked states
 * while keeping DISABLED / BROKEN seats unbookable and preserving aisles/walkways/exits.
 */
export function getCustomerShowMatrix(show) {
  const theaterId = show?.cinemaId || 1;
  const screenMatch = String(show?.screenName || '').match(/screen\s*(\d+)/i);
  const screenId = show?.screenId || (screenMatch ? Number(screenMatch[1]) : 1);
  const layout = getScreenLayout(theaterId, screenId, show?.screenName || 'Screen 1');

  let runningId = 1;
  const rowsWithStatus = layout.rows.map((row) => {
    if (row.isWalkway) return row;
    let seatNum = 1;
    const cells = row.cells.map((cell) => {
      if (cell.kind !== 'SEAT') return cell;
      const currentNum = seatNum++;
      const currentId = runningId++;
      const cat = SEAT_CATEGORIES[cell.category] || SEAT_CATEGORIES.STANDARD;

      let bookingStatus = 'AVAILABLE';
      if (cell.availability === 'DISABLED') bookingStatus = 'DISABLED';
      else if (cell.availability === 'BROKEN') bookingStatus = 'BROKEN';
      else {
        // Deterministic demo occupied/held pattern when backend is offline
        if ((row.rowLabel === 'E' && (currentNum === 4 || currentNum === 5)) || (row.rowLabel === 'D' && currentNum === 7)) {
          bookingStatus = 'BOOKED';
        } else if (row.rowLabel === 'C' && (currentNum === 3 || currentNum === 4)) {
          bookingStatus = 'HELD';
        }
      }

      return {
        ...cell,
        seatId: currentId,
        seatRow: row.rowLabel,
        seatNumber: currentNum,
        seatType: cat.id,
        price: cat.price,
        status: bookingStatus,
      };
    });
    return { ...row, cells };
  });

  return { ...layout, rows: rowsWithStatus };
}

/**
 * Generates Heat Map telemetry per row, per section/category, and per seat for Theater Manager Analytics.
 */
export function computeScreenHeatMap(theaterId = 1, screenId = 1, screenName = 'Screen 1') {
  const layout = getScreenLayout(theaterId, screenId, screenName);
  const categoryStats = {};

  Object.keys(SEAT_CATEGORIES).forEach((key) => {
    categoryStats[key] = {
      id: key,
      label: SEAT_CATEGORIES[key].label,
      color: SEAT_CATEGORIES[key].dot,
      totalSeats: 0,
      bookedSeats: 0,
      revenue: 0,
      occupancyPercent: 0,
    };
  });

  const rowMetrics = [];
  const heatRows = layout.rows.map((row, rIdx) => {
    if (row.isWalkway) return { ...row, cells: row.cells, rowOccupancy: 0 };

    let rowSeats = 0;
    let rowBooked = 0;
    let rowRevenue = 0;

    // Higher baseline demand in middle/back premium rows (C, D, E)
    const rowAffinity = Math.min(0.96, 0.42 + rIdx * 0.11);

    let seatNum = 1;
    const cells = row.cells.map((cell, cIdx) => {
      if (cell.kind !== 'SEAT') return cell;
      const num = seatNum++;
      const cat = SEAT_CATEGORIES[cell.category] || SEAT_CATEGORIES.STANDARD;

      if (cell.availability !== 'ACTIVE') {
        return { ...cell, seatNumber: num, heatScore: 0, bookedCount: 0, revenue: 0 };
      }

      // Center seats get higher heat than edge seats
      const centerDist = Math.abs(cIdx - (layout.cols - 1) / 2) / ((layout.cols || 10) / 2);
      const heatScore = Math.round(Math.max(18, Math.min(99, (rowAffinity - centerDist * 0.28) * 100)));
      const isCurrentlyBooked = heatScore >= 62;
      const showsSampled = 12;
      const bookedCount = Math.round((heatScore / 100) * showsSampled);
      const seatRevenue = bookedCount * cat.price;

      rowSeats++;
      if (isCurrentlyBooked) rowBooked++;
      rowRevenue += seatRevenue;

      if (categoryStats[cat.id]) {
        categoryStats[cat.id].totalSeats += 1;
        if (isCurrentlyBooked) categoryStats[cat.id].bookedSeats += 1;
        categoryStats[cat.id].revenue += seatRevenue;
      }

      return {
        ...cell,
        seatNumber: num,
        heatScore,
        bookedCount,
        revenue: seatRevenue,
      };
    });

    const rowOccupancy = rowSeats > 0 ? Math.round((rowBooked / rowSeats) * 100) : 0;
    rowMetrics.push({
      rowLabel: row.rowLabel,
      totalSeats: rowSeats,
      bookedSeats: rowBooked,
      occupancyPercent: rowOccupancy,
      revenue: rowRevenue,
    });

    return { ...row, cells, rowOccupancy };
  });

  const sections = Object.values(categoryStats)
    .filter((s) => s.totalSeats > 0)
    .map((s) => ({
      ...s,
      occupancyPercent: Math.round((s.bookedSeats / s.totalSeats) * 100),
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const totalSeats = rowMetrics.reduce((acc, r) => acc + r.totalSeats, 0);
  const totalBooked = rowMetrics.reduce((acc, r) => acc + r.bookedSeats, 0);
  const totalRevenue = rowMetrics.reduce((acc, r) => acc + r.revenue, 0);
  const overallOccupancy = totalSeats > 0 ? Math.round((totalBooked / totalSeats) * 100) : 0;

  const sortedRows = [...rowMetrics].sort((a, b) => b.occupancyPercent - a.occupancyPercent);

  return {
    layout: { ...layout, rows: heatRows },
    rowMetrics: sortedRows,
    sections,
    overallOccupancy,
    totalSeats,
    totalBooked,
    totalRevenue,
  };
}

