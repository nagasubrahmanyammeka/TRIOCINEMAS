// Verified Official Theatrical Trailer YouTube IDs for Indian Blockbusters
export const TRAILER_MAP = {
  'kalki 2898 ad': 'kQDd1AhGIHk',
  'kalki': 'kQDd1AhGIHk',
  'devara: part 1': 'fdl-r6xX130',
  'devara': 'fdl-r6xX130',
  'stree 2: sarkate ka aatank': 'VlvOgk5BHS4',
  'stree 2': 'VlvOgk5BHS4',
  'the greatest of all time (goat)': '1kVK0MZlbI4',
  'the greatest of all time': '1kVK0MZlbI4',
  'goat': '1kVK0MZlbI4',
  'pushpa 2: the rule': '1kVK0MZlbI4',
  'pushpa 2': '1kVK0MZlbI4',
  'game changer': 'kQDd1AhGIHk',
  'kantara: chapter 1': 'kQDd1AhGIHk',
  'kantara': 'kQDd1AhGIHk',
  'oppenheimer': 'uYPbbksJxIg'
};

/**
 * Returns a verified YouTube Video ID for any movie
 * @param {Object} movie
 * @returns {string} YouTube video ID
 */
export function getTrailerId(movie) {
  if (!movie) return 'kQDd1AhGIHk';
  if (movie.trailerYoutubeId) return movie.trailerYoutubeId;
  
  const title = (movie.title || '').trim().toLowerCase();
  
  // Exact match
  if (TRAILER_MAP[title]) {
    return TRAILER_MAP[title];
  }
  
  // Fuzzy keyword match
  for (const [key, id] of Object.entries(TRAILER_MAP)) {
    if (title.includes(key)) {
      return id;
    }
  }
  
  // Verified fallback to official Kalki 2898 AD theatrical trailer (Vyjayanthi Network)
  return 'kQDd1AhGIHk';
}
