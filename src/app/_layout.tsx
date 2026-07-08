import { Suspense } from 'react';
import { ActivityIndicator, View, LogBox } from 'react-native';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { theme } from '@/constants/theme';
import { DATABASE_NAME } from '@/database/db';
// Fix 1: Corrected path casing and string name to match MigrationGate.tsx
import MigrationGate from '@/database/MigrateGate';

LogBox.ignoreLogs([
  'Image: style.resizeMode is deprecated',
]);

function Loading() {
  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background, justifyContent: 'center' }}>
      <ActivityIndicator color={theme.colors.accent} />
    </View>
  );
}

export default function RootLayout() {
  return (
    <Suspense fallback={<Loading />}>
      <SQLiteProvider databaseName={DATABASE_NAME} options={{ enableChangeListener: true }} useSuspense>
        <MigrationGate>
          {/* Fix 2: Ensuring the internal router stack mapping resolves cleanly */}
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          </Stack>
        </MigrationGate>
      </SQLiteProvider>
    </Suspense>
  );
}
