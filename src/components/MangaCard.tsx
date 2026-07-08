import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '@/constants/theme';
import type { MangaRow } from '@/database/schemas';

type Props = {
  manga: MangaRow;
  onPress: () => void;
};

export default function MangaCard({ manga, onPress }: Props) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Image
        source={{ uri: manga.cover ?? undefined }}
        style={styles.cover}
        resizeMode="cover"
      />
      <View style={styles.overlay}>
        <Text style={styles.title} numberOfLines={2}>
          {manga.name}
        </Text>
        {!!manga.chaptersUnread && manga.chaptersUnread > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{manga.chaptersUnread}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '31%',
    aspectRatio: 2 / 3,
    borderRadius: theme.radius.sm,
    overflow: 'hidden',
    backgroundColor: theme.colors.surfaceElevated,
    margin: '1.15%',
  },
  cover: { width: '100%', height: '100%' },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: theme.spacing.xs,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  title: { color: theme.colors.textPrimary, fontSize: 12, fontWeight: '500' },
  badge: {
    position: 'absolute',
    top: -22,
    right: theme.spacing.xs,
    backgroundColor: theme.colors.accent,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  badgeText: { color: '#000', fontSize: 10, fontWeight: '700' },
});