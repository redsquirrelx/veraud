'use strict';

const DISTANCE_CACHE = new Map();

class RoutePlanner {
  distance(origin, destination) {
    const key = `${origin}:${destination}`;
    if (!DISTANCE_CACHE.has(key)) {
      DISTANCE_CACHE.set(key, lookupDistance(origin, destination));
    }
    return DISTANCE_CACHE.get(key);
  }
}

function lookupDistance(origin, destination) {
  if (origin === destination) return 0;
  return (origin.length + destination.length) * 3;
}

module.exports = { RoutePlanner };
