import 'dotenv/config';
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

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

  const existingSpaces = await prisma.space.count();
  if (existingSpaces === 0) {
    await prisma.space.createMany({
      data: [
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
      ],
    });
  }

  console.log('Seed completado: usuarios demo/admin y espacios creados.');
}

main()
  .catch((error) => {
    console.error('Error en seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
