import { BookingStatus } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../middlewares/error.middleware';
import { CreateSpaceInput } from './spaces.schema';

const OPEN_HOUR = 8;
const CLOSE_HOUR = 22;

export async function listSpaces(category?: string) {
  return prisma.space.findMany({
    where: {
      isActive: true,
      ...(category && category !== 'Todos' ? { category } : {}),
    },
    orderBy: { createdAt: 'asc' },
  });
}

export async function getSpaceById(id: string) {
  const space = await prisma.space.findUnique({ where: { id } });
  if (!space || !space.isActive) {
    throw new AppError('Espacio no encontrado', 404);
  }
  return space;
}

export async function getSpaceAvailability(spaceId: string, date: string) {
  await getSpaceById(spaceId);

  const now = new Date();
  const activeBookings = await prisma.booking.findMany({
    where: {
      spaceId,
      date,
      OR: [
        { status: BookingStatus.CONFIRMED },
        {
          status: BookingStatus.PENDING,
          expiresAt: { gt: now },
        },
      ],
    },
    select: {
      startHour: true,
      endHour: true,
    },
  });

  const slots = [];
  for (let hour = OPEN_HOUR; hour < CLOSE_HOUR; hour++) {
    const isOccupied = activeBookings.some(
      (b) => hour >= b.startHour && hour < b.endHour
    );
    slots.push({
      hour,
      label: `${String(hour).padStart(2, '0')}:00 - ${String(hour + 1).padStart(2, '0')}:00`,
      available: !isOccupied,
    });
  }

  return { spaceId, date, slots };
}

export async function createSpace(input: CreateSpaceInput) {
  return prisma.space.create({ data: input });
}
