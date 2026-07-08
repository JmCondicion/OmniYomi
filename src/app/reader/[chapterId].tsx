import { StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function ChapterReaderScreen() {
  const { chapterId } = useLocalSearchParams();

  return (
    <View style={styles.container}>
      <Text>Reading Chapter: {chapterId}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

