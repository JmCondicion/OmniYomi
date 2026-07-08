import { StyleSheet, Text, View } from 'react-native';

export default function BrowseScreen() {
  return (
    <View style={styles.container}>
      <Text>Browse Screen</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
