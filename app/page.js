import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatLocationTrail, getLocationTrail } from "@/lib/locations";
import { readId } from "@/lib/ids";
import { Suspense } from "react";

export default function Homepage({ searchParams }) {

  return (
    <main>
      <h1>Where is it?</h1>
      <Suspense fallback={<p>Loading inventory..</p>}>
        <InventoryList searchParams={searchParams} />
      </Suspense>
    </main>
  )

}

async function InventoryList({ searchParams }) {
  await connection();

  const filters = await searchParams;
  const query = typeof filters.q === 'string' ? filters.q.trim() : '';
  const selectedId = readId(filters.location);

  const locations = await prisma.location.findMany({ orderBy: { name: 'asc' } });
  const locationsById = new Map(locations.map((location) => [location.id, location]));

  const trails = locations.map((location) => ({
    id: location.id,
    trail: getLocationTrail(location.id, locationsById),
  }));

  const subtreeIds = trails
    .filter(({ trail }) => trail.some((level) => level.id === selectedId))
    .map(({ id }) => id);

  const matchingLocationIds = trails
    .filter(({ trail }) => trail.some((level) =>
      level.name.toLowerCase().includes(query.toLowerCase())
    )).map(({ id }) => id);


  const items = await prisma.item.findMany({
    where: {
      ...(selectedId && { locationId: { in: subtreeIds } }),
      ...(
        query && {
          OR: [
            { name: { contains: query } },
            { locationId: { in: matchingLocationIds } }
          ]
        }
      )
    },
    orderBy: { name: 'asc' }
  });

  return (
    <>
      <form method="get" action="/">
        <label>
          Search items or locations
          <input name="q" defaultValue={query} />
        </label>
        <label>
          Location
          <select name="location" defaultValue={selectedId ?? ''}>
            <option value="">All locations</option>
            {trails.map(({ id, trail }) => (
              <option key={id} value={id}>{formatLocationTrail(trail)}</option>
            ))}
          </select>
        </label>
        <button type="submit">Search</button>
      </form>

      {items.length === 0 && <p>No items matched.</p>}

      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.name}</strong> - {formatLocationTrail(
              getLocationTrail(item.locationId, locationsById)
            )}{' '}<a href={`/items/${item.id}/edit`}>Edit {item.name}</a>
          </li>
        ))}
      </ul>
    </>
  )
}