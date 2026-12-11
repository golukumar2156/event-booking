import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const DAY_MS = 24 * 60 * 60 * 1000;

/** Dates are relative to "now" so a fresh seed always yields upcoming events. */
const inDays = (days: number, hour = 19): Date => {
  const date = new Date(Date.now() + days * DAY_MS);
  date.setUTCHours(hour, 0, 0, 0);
  return date;
};

const events = [
  {
    code: 'ROCK-ARENA',
    name: 'Rock the Arena',
    venue: 'Jawaharlal Nehru Stadium, Delhi',
    category: 'CONCERT',
    startsAt: inDays(7),
    price: 1499,
    seatsAvailable: 500,
  },
  {
    code: 'JAZZ-NIGHT',
    name: 'Jazz by the Bay',
    venue: 'NCPA, Mumbai',
    category: 'CONCERT',
    startsAt: inDays(14, 20),
    price: 899.5,
    seatsAvailable: 120,
  },
  {
    code: 'DEVCONF',
    name: 'DevConf India',
    venue: 'Bangalore International Exhibition Centre',
    category: 'CONFERENCE',
    startsAt: inDays(21, 9),
    price: 2999,
    seatsAvailable: 800,
  },
  {
    code: 'AI-SUMMIT',
    name: 'Applied AI Summit',
    venue: 'HICC, Hyderabad',
    category: 'CONFERENCE',
    startsAt: inDays(35, 10),
    price: 4500,
    seatsAvailable: 300,
  },
  {
    code: 'IPL-FINAL',
    name: 'T20 League Final',
    venue: 'Eden Gardens, Kolkata',
    category: 'SPORTS',
    startsAt: inDays(28),
    price: 2500,
    seatsAvailable: 1000,
  },
  {
    code: 'CITY-MARATHON',
    name: 'City Half Marathon',
    venue: 'Marine Drive, Mumbai',
    category: 'SPORTS',
    startsAt: inDays(42, 5),
    price: 750,
    seatsAvailable: 2000,
  },
  {
    code: 'HAMLET',
    name: 'Hamlet',
    venue: 'Prithvi Theatre, Mumbai',
    category: 'THEATRE',
    startsAt: inDays(10),
    price: 600,
    seatsAvailable: 80,
  },
  {
    code: 'COMEDY-GALA',
    name: 'Stand-up Comedy Gala',
    venue: 'Siri Fort Auditorium, Delhi',
    category: 'THEATRE',
    startsAt: inDays(18, 21),
    price: 799,
    seatsAvailable: 4,
  },
];

async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: { role: 'ADMIN' },
    create: { name: 'Admin', email: 'admin@example.com', passwordHash, role: 'ADMIN' },
  });

  for (const event of events) {
    await prisma.event.upsert({ where: { code: event.code }, update: event, create: event });
  }
  console.log(`Seeded admin@example.com and ${events.length} events`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
