import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    seed: 'ts-node prisma/seed.ts',
  },
  datasource: {
    // `prisma generate` no necesita conexión (p. ej. durante el build de Docker)
    url: process.env.DATABASE_URL ?? '',
  },
});
