import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Game } from '../data/games';
import { colors, radius } from '../theme';

interface Props {
  game: Game | null;
  onClose: () => void;
}

/** Hoja inferior con comentarios de ejemplo (solo lectura en la demo). */
export default function CommentsSheet({ game, onClose }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <Modal
      visible={game !== null}
      transparent
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar comentarios" />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.handle} />
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {game?.comments.length ?? 0} comentarios
          </Text>
          <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Cerrar">
            <Text style={styles.close}>✕</Text>
          </Pressable>
        </View>
        <FlatList
          data={game?.comments ?? []}
          keyExtractor={(c) => c.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={[styles.avatar, { backgroundColor: game?.cover.accent ?? colors.accent }]}>
                <Text style={styles.avatarText}>{item.author.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.author}>
                  {item.author} <Text style={styles.ago}>· {item.ago}</Text>
                </Text>
                <Text style={styles.body}>{item.body}</Text>
              </View>
            </View>
          )}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    maxHeight: '65%',
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  handle: {
    alignSelf: 'center',
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginTop: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
  },
  close: {
    color: colors.textDim,
    fontSize: 20,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.accentText,
    fontWeight: '900',
    fontSize: 16,
  },
  rowBody: {
    flex: 1,
  },
  author: {
    color: colors.textDim,
    fontSize: 13,
    fontWeight: '700',
  },
  ago: {
    color: colors.textMuted,
    fontWeight: '400',
  },
  body: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 3,
  },
});
