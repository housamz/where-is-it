export function getLocationTrail(locationId, locationsById) {
  const trail = [];
  const visited = new Set();
  let current = locationsById.get(locationId);

  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    trail.push(current);
    current = locationsById.get(current.parentId);
  }

  return trail;
}

export function formatLocationTrail(trail) {
  return trail.map((location) => location.name).join(' → ');
}