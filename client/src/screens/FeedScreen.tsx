import { useCallback, useState } from 'react';
import { FlatList, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GameCard from '../components/GameCard';
import { GAMES, type Game } from '../data/games';
import { colors } from '../theme';

interface Props {
  liked: Record<string, boolean>;
  onLike: (id: string) => void;
  onComments: (id: string) => void;
  onPlay: (id: string) => void;
}

export default function FeedScreen({ liked, onLike, onComments, onPlay }: Props) {
  const insets = useSafeAreaInsets();
  const [height, setHeight] = useState(0);

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    setHeight(Math.round(e.nativeEvent.layout.height));
  }, []);

  const renderItem = useCallback(
    ({ item }: { item: Game }) => (
      <GameCard
        game={item}
        height={height}
        bottomInset={insets.bottom}
        liked={!!liked[item.id]}
        likeCount={item.likes + (liked[item.id] ? 1 : 0)}
        commentCount={item.comments.length}
        onLike={onLike}
        onComments={onComments}
        onPlay={onPlay}
      />
    ),
    [height, insets.bottom, liked, onLike, onComments, onPlay],
  );

  return (
    <View style={styles.root} onLayout={onLayout}>
      {height > 0 && (
        <FlatList
          data={GAMES}
          keyExtractor={(g) => g.id}
          renderItem={renderItem}
          extraData={liked}
          pagingEnabled
          decelerationRate="fast"
          snapToInterval={height}
          snapToAlignment="start"
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          windowSize={3}
          removeClippedSubviews
        />
      )}

      {/* Cabecera flotante */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]} pointerEvents="none">
        <Text style={styles.logo}>
          indie<Text style={styles.logoAccent}>loop</Text>
        </Text>
        <View style={styles.forYou}>
          <Text style={styles.forYouText}>Para ti</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  logo: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  logoAccent: {
    color: colors.accent,
  },
  forYou: {
    borderBottomWidth: 2,
    borderBottomColor: colors.text,
    paddingBottom: 2,
  },
  forYouText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
});
