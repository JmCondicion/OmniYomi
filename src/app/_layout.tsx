import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { drizzleDb } from '../database/db';
import migrations from '../../drizzle/migrations';

export default function RootLayout() {
  const { success, error } = useMigrations(drizzleDb, migrations);

  if (error) {
    console.error('Migration failed:', error);
  }
  if (!success) {
    return null; // or a loading spinner
  }

  return (/* your existing layout */);
}