import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from '../../drizzle/migrations';
import { schema } from './schemas';

const expoDb = openDatabaseSync('reader.db', { enableChangeListener: true });

export const drizzleDb = drizzle(expoDb, { schema });

// Call this once near your app root (e.g. in app/_layout.tsx) to run
// pending migrations before rendering anything that reads from the DB.
export function useDbMigrations() {
  return useMigrations(drizzleDb, migrations);
}  