import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

try {
  await prisma.$transaction(async (tx) => {
    if (await tx.location.count() > 0) {
      console.log('Kept the existing locations and items.');
      return;
    }

    const bedroom = await tx.location.create({ data: { name: 'Master Bedroom' } });
    const cabinet = await tx.location.create({
      data: { name: 'Cabinet', parentId: bedroom.id },
    });
    const drawer = await tx.location.create({
      data: { name: 'Top Drawer', parentId: cabinet.id },
    });
    const hall = await tx.location.create({ data: { name: 'Hall' } });
    const shelf = await tx.location.create({
      data: { name: 'Shelf', parentId: hall.id },
    });

    await tx.item.createMany({
      data: [
        { name: 'USB-C cable', locationId: drawer.id },
        { name: 'Spare batteries', locationId: drawer.id },
        { name: 'Tape measure', locationId: cabinet.id },
        { name: 'HDMI cable', locationId: shelf.id },
      ],
    });
    console.log('Added five locations and four items.');
  });
} finally {
  await prisma.$disconnect();
}
