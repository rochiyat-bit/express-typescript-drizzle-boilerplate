import { sql } from 'drizzle-orm';
import postgres from 'postgres';
import * as dotenv from 'dotenv';

dotenv.config();

const resetDatabase = async () => {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error('DATABASE_URL is not set');
  }

  console.log('🔄 Resetting database...');

  const client = postgres(connectionString, { max: 1 });

  try {
    // Drop all tables
    await client`DROP SCHEMA public CASCADE`;
    await client`CREATE SCHEMA public`;
    await client`GRANT ALL ON SCHEMA public TO public`;

    console.log('✅ Database reset completed');
    console.log('ℹ️  Run migrations to recreate tables: npm run db:migrate');
  } catch (error) {
    console.error('❌ Reset failed:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
};

resetDatabase();
