import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const SPACES_DATA = [
  {
    name: 'Cancha Fútbol 7 - Arena Norte',
    category: 'Fútbol',
    description:
      'Césped sintético FIFA Quality Pro, iluminación LED nocturna, vestuarios y estacionamiento privado.',
    pricePerHourCents: 4500,
    capacity: 14,
    location: 'Sede Norte',
    imageUrl:
      'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Pista Pádel Cristal #1',
    category: 'Pádel',
    description:
      'Pista panorámica de cristal templado con césped azul oficial y alquiler de palas disponible.',
    pricePerHourCents: 3000,
    capacity: 4,
    location: 'Sede Central',
    imageUrl:
      'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Cancha Tenis Polvo de Ladrillo',
    category: 'Tenis',
    description:
      'Superficie profesional de arcilla mantenida diariamente, ideal para entrenamientos y partidos.',
    pricePerHourCents: 2800,
    capacity: 4,
    location: 'Sede Central',
    imageUrl:
      'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Sala Coworking & Reuniones Pro',
    category: 'Coworking',
    description:
      'Sala privada con pantalla 4K, pizarra de vidrio, fibra simétrica 1Gbps y café incluido.',
    pricePerHourCents: 2200,
    capacity: 10,
    location: 'Sede Centro',
    imageUrl:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Estadio Fútbol 11 - Campo Sur',
    category: 'Fútbol',
    description:
      'Cancha reglamentaria para torneos y partidos 11vs11 con gradería techada, camerinos y marcador digital.',
    pricePerHourCents: 7500,
    capacity: 22,
    location: 'Sede Sur',
    imageUrl:
      'https://images.unsplash.com/photo-1529900748604-07564a03e7a6?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Cancha Básquetbol Indoor Arena',
    category: 'Básquet',
    description:
      'Duela profesional de arce canadiense, tableros de vidrio templado, aire acondicionado y cronómetro de 24s.',
    pricePerHourCents: 4000,
    capacity: 10,
    location: 'Sede Norte',
    imageUrl:
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Pista Pádel Techada #2',
    category: 'Pádel',
    description:
      'Cancha cubierta climatizada para jugar sin importar el clima, con iluminación antideslumbrante.',
    pricePerHourCents: 3400,
    capacity: 4,
    location: 'Sede Sur',
    imageUrl:
      'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Estudio Podcast & Streaming 4K',
    category: 'Coworking',
    description:
      'Cabina insonorizada equipada con 4 micrófonos Shure, cámaras 4K, iluminación RGB y consola de audio.',
    pricePerHourCents: 3200,
    capacity: 6,
    location: 'Sede Centro',
    imageUrl:
      'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=900&q=80',
  },
];

async function main() {
  const demoPasswordHash = await bcrypt.hash('Demo1234!', 10);
  const adminPasswordHash = await bcrypt.hash('Admin1234!', 10);

  await prisma.user.upsert({
    where: { email: 'demo@sporthub.dev' },
    update: {},
    create: {
      name: 'Usuario Demo',
      email: 'demo@sporthub.dev',
      passwordHash: demoPasswordHash,
      role: Role.USER,
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@sporthub.dev' },
    update: {},
    create: {
      name: 'Admin SportHub',
      email: 'admin@sporthub.dev',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  let createdCount = 0;
  for (const space of SPACES_DATA) {
    const existing = await prisma.space.findFirst({
      where: { name: space.name },
    });
    if (!existing) {
      await prisma.space.create({ data: space });
      createdCount += 1;
    }
  }

  console.log(`Seed completado: ${createdCount} espacios nuevos agregados en PostgreSQL.`);
}

main()
  .catch((error) => {
    console.error('Error en seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
