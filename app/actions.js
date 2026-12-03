'use server';

import { notFound, redirect } from 'next/navigation';
import { prisma } from '../lib/prisma';
import { readId } from '../lib/ids';

function readName(formData) {
  const value = formData.get('name');
  const name = typeof value === 'string' ? value.trim() : '';
  return name.length >= 1 && name.length <= 80 ? name : null;
}

export async function addLocation(formData) {
  const name = readName(formData);
  const parentValue = formData.get('locationId');
  const parentId = readId(parentValue);

  if (!name || (parentValue !== '' && !parentId)) {
    redirect('/inventory?error=location');
  }
  if (parentId && !await prisma.location.findUnique({ where: { id: parentId } })) {
    redirect('/inventory?error=location');
  }

  await prisma.location.create({ data: { name, parentId } });
  redirect('/inventory');
}

export async function saveItem(itemId, formData) {
  const name = readName(formData);
  const locationId = readId(formData.get('locationId'));
  const returnTo = itemId === null ? '/inventory' : `/items/${itemId}/edit`;

  if (!name || !locationId ||
      !await prisma.location.findUnique({ where: { id: locationId } })) {
    redirect(`${returnTo}?error=item`);
  }

  const data = { name, locationId };
  if (itemId === null) {
    await prisma.item.create({ data });
  } else {
    const { count } = await prisma.item.updateMany({ where: { id: itemId }, data });
    if (count === 0) notFound();
  }

  redirect('/');
}
