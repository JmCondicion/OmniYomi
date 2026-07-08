import { PropsWithChildren } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import { theme } from '@/constants/theme';
import { useDrizzleDb } from './useDb';
import migrations from '../../drizzle/migrations';

export default function MigrationGate({ children }: PropsWithChildren) {
  const db = useDrizzleDb();
  const { success, error } = useMigrations(db, migrations);

  // 1. Block the app and show the error if the migration fails
  if (error) {
    console.error('Migration failed:', error);
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ color: 'red', fontWeight: 'bold', marginBottom: 10 }}>Database Error</Text>
        <Text style={{ color: theme.colors.text || '#fff', textAlign: 'center' }}>{error.message}</Text>
      </View>
    );
  }

  // 2. Keep showing the loader while success is still false
  if (!success) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={theme.colors.accent} size="large" />
      </View>
    );
  }

  // 3. Render the application safely once migrations are 100% complete
  return <>{children}</>;
}
