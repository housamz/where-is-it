import { formatLocationTrail, getLocationTrail } from '../lib/locations';

export default function LocationSelect({ locations, allowRoot = false, currentId }) {
  const byId = new Map(locations.map((location) => [location.id, location]));

  return (
    <label>
      {allowRoot ? 'Parent location' : 'Location'}
      <select name="locationId" required={!allowRoot} defaultValue={currentId ?? ''}>
        <option value="">{allowRoot ? 'No parent' : 'Choose a location'}</option>
        {locations.map(({ id }) => (
          <option key={id} value={id}>
            {formatLocationTrail(getLocationTrail(id, byId))}
          </option>
        ))}
      </select>
    </label>
  );
}
