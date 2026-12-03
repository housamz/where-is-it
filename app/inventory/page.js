import { connection } from 'next/server';
import { prisma } from '../../lib/prisma';
import { addLocation, saveItem } from '../actions';
import LocationSelect from '../location-select';
import { Suspense } from "react";

export default function InventoryPage({ searchParams }) {
  <Suspense fallback={<p>Loading inventory..</p>}>
    <DataInventoryPage searchParams={searchParams} />
  </Suspense>
}

async function DataInventoryPage({ searchParams }) {
  await connection();
  const { error } = await searchParams;
  const locations = await prisma.location.findMany({ orderBy: { name: 'asc' } });

  return (
    <main>
      <h1>Add locations and items</h1>
      <p><a href="/">Back to search</a></p>

      <h2>Add a location</h2>
      {error === 'location' && <p role="alert">Enter a name and choose a valid parent or no parent.</p>}
      <form action={addLocation}>
        <label>Location name <input name="name" required maxLength={80} /></label>
        <LocationSelect locations={locations} allowRoot />
        <button type="submit">Save location</button>
      </form>

      <h2>Add an item</h2>
      {error === 'item' && <p role="alert">Enter an item name and select an existing location.</p>}
      {locations.length === 0 ? <p>Add a location first.</p> : (
        <form action={saveItem.bind(null, null)}>
          <label>Item name <input name="name" required maxLength={80} /></label>
          <LocationSelect locations={locations} />
          <button type="submit">Save item</button>
        </form>
      )}
    </main>
  );
}
