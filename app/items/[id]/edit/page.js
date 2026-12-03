import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { readId } from '../../../../lib/ids';
import { prisma } from '../../../../lib/prisma';
import { saveItem } from '../../../actions';
import LocationSelect from '../../../location-select';
import { Suspense } from "react";

export default function EditItemPage({ params, searchParams }) {

  return (<Suspense fallback={<p>Loading inventory..</p>}>
    <EditItemPageForm params={params} searchParams={searchParams} />
  </Suspense>)
}

async function EditItemPageForm({ params, searchParams }) {
  await connection();
  const id = readId((await params).id);
  if (!id) notFound();

  const item = await prisma.item.findUnique({ where: { id } });
  if (!item) notFound();

  const { error } = await searchParams;
  const locations = await prisma.location.findMany({ orderBy: { name: 'asc' } });

  return (
    <main>
      <h1>Edit {item.name}</h1>
      <p><a href="/">Back to search</a></p>

      {error === 'item' && <p role="alert">Enter an item name and select an existing location.</p>}
      <form action={saveItem.bind(null, item.id)}>
        <label>
          Item name
          <input name="name" required maxLength={80} defaultValue={item.name} />
        </label>
        <LocationSelect locations={locations} currentId={item.locationId} />
        <button type="submit">Save changes</button>
      </form>
    </main>
  );
}
