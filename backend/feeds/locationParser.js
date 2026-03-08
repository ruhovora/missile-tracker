// Extracts origin, target, and event_type from news article text.
// Uses keyword + place-name matching — no external API needed.

const LOCATIONS = {
  // Iran
  'iran':      { lat: 32.4279, lng: 53.6880, country: 'Iran' },
  'tehran':    { lat: 35.6892, lng: 51.3890, country: 'Iran' },
  'isfahan':   { lat: 32.6546, lng: 51.6680, country: 'Iran' },
  'tabriz':    { lat: 38.0962, lng: 46.2738, country: 'Iran' },
  'shiraz':    { lat: 29.5918, lng: 52.5837, country: 'Iran' },
  'mashhad':   { lat: 36.2972, lng: 59.6067, country: 'Iran' },
  'ahvaz':     { lat: 31.3183, lng: 48.6706, country: 'Iran' },
  'kermanshah':{ lat: 34.3142, lng: 47.0650, country: 'Iran' },
  'natanz':    { lat: 33.5204, lng: 51.9246, country: 'Iran' },
  'fordow':    { lat: 34.8847, lng: 50.9942, country: 'Iran' },

  // Israel
  'israel':      { lat: 31.0461, lng: 34.8516, country: 'Israel' },
  'tel aviv':    { lat: 32.0853, lng: 34.7818, country: 'Israel' },
  'jerusalem':   { lat: 31.7683, lng: 35.2137, country: 'Israel' },
  'haifa':       { lat: 32.7940, lng: 34.9896, country: 'Israel' },
  'eilat':       { lat: 29.5577, lng: 34.9519, country: 'Israel' },
  'beer sheva':  { lat: 31.2530, lng: 34.7915, country: 'Israel' },
  'netanya':     { lat: 32.3226, lng: 34.8533, country: 'Israel' },
  'ashkelon':    { lat: 31.6688, lng: 34.5743, country: 'Israel' },
  'ashdod':      { lat: 31.8044, lng: 34.6553, country: 'Israel' },
  'dimona':      { lat: 31.0667, lng: 35.0333, country: 'Israel' },
  'negev':       { lat: 30.8124, lng: 34.8851, country: 'Israel' },

  // Gaza / Palestine
  'gaza':        { lat: 31.5017, lng: 34.4674, country: 'Gaza' },
  'rafah':       { lat: 31.2898, lng: 34.2484, country: 'Gaza' },
  'khan younis': { lat: 31.3407, lng: 34.3061, country: 'Gaza' },
  'ramallah':    { lat: 31.9038, lng: 35.2034, country: 'West Bank' },
  'west bank':   { lat: 31.9522, lng: 35.2332, country: 'West Bank' },

  // Lebanon
  'lebanon':   { lat: 33.8547, lng: 35.8623, country: 'Lebanon' },
  'beirut':    { lat: 33.8938, lng: 35.5018, country: 'Lebanon' },
  'tripoli':   { lat: 34.4367, lng: 35.8497, country: 'Lebanon' },
  'south lebanon': { lat: 33.2703, lng: 35.2037, country: 'Lebanon' },
  'tyre':      { lat: 33.2705, lng: 35.2037, country: 'Lebanon' },

  // Syria
  'syria':     { lat: 34.8021, lng: 38.9968, country: 'Syria' },
  'damascus':  { lat: 33.5138, lng: 36.2765, country: 'Syria' },
  'aleppo':    { lat: 36.2021, lng: 37.1343, country: 'Syria' },
  'latakia':   { lat: 35.5317, lng: 35.7917, country: 'Syria' },

  // Iraq
  'iraq':      { lat: 33.2232, lng: 43.6793, country: 'Iraq' },
  'baghdad':   { lat: 33.3152, lng: 44.3661, country: 'Iraq' },
  'erbil':     { lat: 36.1901, lng: 44.0091, country: 'Iraq' },
  'mosul':     { lat: 36.3350, lng: 43.1189, country: 'Iraq' },
  'basra':     { lat: 30.5085, lng: 47.7835, country: 'Iraq' },

  // Yemen
  'yemen':     { lat: 15.5527, lng: 48.5164, country: 'Yemen' },
  'sanaa':     { lat: 15.3694, lng: 44.1910, country: 'Yemen' },
  'aden':      { lat: 12.7797, lng: 45.0095, country: 'Yemen' },
  'hodeidah':  { lat: 14.7978, lng: 42.9450, country: 'Yemen' },

  // Saudi Arabia
  'saudi arabia': { lat: 23.8859, lng: 45.0792, country: 'Saudi Arabia' },
  'riyadh':       { lat: 24.6877, lng: 46.7219, country: 'Saudi Arabia' },
  'jeddah':       { lat: 21.5433, lng: 39.1728, country: 'Saudi Arabia' },

  // Jordan
  'jordan': { lat: 30.5852, lng: 36.2384, country: 'Jordan' },
  'amman':  { lat: 31.9454, lng: 35.9284, country: 'Jordan' },

  // UAE / Gulf
  'uae':       { lat: 23.4241, lng: 53.8478, country: 'UAE' },
  'dubai':     { lat: 25.2048, lng: 55.2708, country: 'UAE' },
  'abu dhabi': { lat: 24.4539, lng: 54.3773, country: 'UAE' },
};

// Event type keyword sets
const TYPE_KEYWORDS = {
  intercept:  ['intercept', 'shot down', 'downed', 'destroyed in flight', 'iron dome', 'arrow missile', 'david\'s sling', 'air defense', 'anti-missile'],
  airstrike:  ['airstrike', 'air strike', 'airstrikes', 'bombing', 'bombed', 'air attack', 'warplane', 'fighter jet', 'f-35', 'f-16', 'jets struck'],
  drone:      ['drone', 'uav', 'unmanned aerial', 'shahed', 'loitering munition'],
  launch:     ['launched', 'fired', 'launch', 'volley', 'salvo', 'barrage', 'fired toward', 'fired at'],
  impact:     ['struck', 'hit', 'exploded', 'explosion', 'blast', 'impact', 'landed', 'fell', 'damage', 'casualties'],
};

// Phrases that indicate origin → target direction
const FROM_PATTERNS = [
  /from\s+([a-z\s]+?)\s+(?:toward|towards|at|targeting|into|striking)\s+([a-z\s]+?)(?:\s|,|\.)/gi,
  /([a-z\s]+?)\s+(?:launched?|fired?)\s+(?:\w+\s+)*(?:at|toward|towards|targeting|into)\s+([a-z\s]+?)(?:\s|,|\.)/gi,
  /([a-z\s]+?)\s+(?:struck|hit|attacked)\s+([a-z\s]+?)(?:\s|,|\.)/gi,
  /attack(?:s|ed)?\s+(?:on|against)\s+([a-z\s]+?)\s+(?:from|by|originating)\s+([a-z\s]+?)(?:\s|,|\.)/gi,
];

function findLocation(text) {
  const lower = text.toLowerCase();
  // Sort by name length descending so "tel aviv" matches before "tel"
  const sorted = Object.keys(LOCATIONS).sort((a, b) => b.length - a.length);
  for (const name of sorted) {
    if (lower.includes(name)) return { name, ...LOCATIONS[name] };
  }
  return null;
}

function detectEventType(text) {
  const lower = text.toLowerCase();
  for (const [type, keywords] of Object.entries(TYPE_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw))) return type;
  }
  return 'unknown';
}

function extractLocations(title, description) {
  const fullText = `${title} ${description || ''}`;
  const lower = fullText.toLowerCase();

  // Try directional patterns first
  for (const pattern of FROM_PATTERNS) {
    pattern.lastIndex = 0;
    const match = pattern.exec(lower);
    if (match) {
      const [, a, b] = match;
      const locA = findLocationInPhrase(a.trim());
      const locB = findLocationInPhrase(b.trim());
      if (locA && locB) {
        return { origin: locA, target: locB };
      }
    }
  }

  // Fallback: find all mentioned locations and guess direction
  const found = [];
  const sorted = Object.keys(LOCATIONS).sort((a, b) => b.length - a.length);
  const seen = new Set();

  for (const name of sorted) {
    if (lower.includes(name) && !seen.has(LOCATIONS[name].country)) {
      found.push({ name, ...LOCATIONS[name] });
      seen.add(LOCATIONS[name].country);
    }
    if (found.length >= 2) break;
  }

  if (found.length >= 2) {
    // Heuristic: if Iran is mentioned with Israel/Lebanon/etc, Iran is likely origin
    const iranFirst = found.findIndex(l => l.country === 'Iran');
    if (iranFirst === 1) found.reverse(); // put Iran first as origin

    // If Israel mentioned with Gaza/Lebanon, Israel is likely origin for airstrikes
    const eventType = detectEventType(fullText);
    const israelIdx = found.findIndex(l => l.country === 'Israel');
    if (israelIdx === 1 && (eventType === 'airstrike' || eventType === 'drone')) {
      found.reverse();
    }

    return { origin: found[0], target: found[1] };
  }

  if (found.length === 1) {
    return { origin: null, target: found[0] };
  }

  return { origin: null, target: null };
}

function findLocationInPhrase(phrase) {
  const sorted = Object.keys(LOCATIONS).sort((a, b) => b.length - a.length);
  for (const name of sorted) {
    if (phrase.includes(name)) return { name, ...LOCATIONS[name] };
  }
  return null;
}

function parseArticle(title, description) {
  const { origin, target } = extractLocations(title, description);
  const eventType = detectEventType(`${title} ${description || ''}`);

  return {
    event_type: eventType,
    origin_lat:  origin?.lat  ?? null,
    origin_lng:  origin?.lng  ?? null,
    origin_name: origin?.name ?? '',
    target_lat:  target?.lat  ?? null,
    target_lng:  target?.lng  ?? null,
    target_name: target?.name ?? '',
  };
}

module.exports = { parseArticle };
