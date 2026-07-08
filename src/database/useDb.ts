import { useSQLiteContext } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { schema } from './schemas';

export function useDrizzleDb() {
  const sqliteDb = useSQLiteContext();
  return drizzle(sqliteDb, { schema });
}