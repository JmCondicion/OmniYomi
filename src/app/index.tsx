import { Redirect } from 'expo-router';

export default function RootIndex() {
  // Automatically forwards the user to your main tab group screen
  return <Redirect href="/(tabs)/browse" />; 
}
