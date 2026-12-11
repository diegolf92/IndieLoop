import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import CommentsSheet from './src/components/CommentsSheet';
import { GAMES } from './src/data/games';
import FeedScreen from './src/screens/FeedScreen';
import PlayerScreen from './src/screens/PlayerScreen';
import { colors } from './src/theme';

/**
 * Navegación mínima con estado local:
 * - playingId === null → Feed
 * - playingId !== null → Game Player encima del feed. El feed (solo vistas ligeras) se mantiene
 *   para conservar la posición del scroll; la WebView se desmonta al volver.
 */
export default function App() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [commentsId, setCommentsId] = useState<string | null>(null);
  const [liked, setLiked] = useState<Record<string, boolean>>({});

  const toggleLike = useCallback((id: string) => {
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);
  const openComments = useCallback((id: string) => setCommentsId(id), []);
  const closeComments = useCallback(() => setCommentsId(null), []);
  const play = useCallback((id: string) => setPlayingId(id), []);
  const back = useCallback(() => setPlayingId(null), []);

  const playing = GAMES.find((g) => g.id === playingId) ?? null;
  const commentsGame = GAMES.find((g) => g.id === commentsId) ?? null;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={styles.root}>
        <FeedScreen liked={liked} onLike={toggleLike} onComments={openComments} onPlay={play} />
        {playing && (
          <View style={StyleSheet.absoluteFill}>
            <PlayerScreen game={playing} onBack={back} />
          </View>
        )}
      </View>
      <CommentsSheet game={commentsGame} onClose={closeComments} />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
