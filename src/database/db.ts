import { drizzle } from 'drizzle-orm/expo-sqlite';
import { schema } from './schemas';
import migrations from '../../drizzle/migrations';

export { migrations, schema };

// Drizzle instance is now created inside a hook (see useDb.ts) using the
// SQLiteContext provided by <SQLiteProvider> in _layout.tsx, instead of
// opening the database eagerly at import time.
export const DATABASE_NAME = 'reader.db';
export type DrizzleSchema = typeof schema;