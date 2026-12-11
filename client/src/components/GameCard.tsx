import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Game } from '../data/games';
import { colors, radius } from '../theme';
import CoverArt from './CoverArt';

interface Props {
  game: Game;
  height: number;
  bottomInset: number;
  liked: boolean;
  likeCount: number;
  commentCount: number;
  onLike: (id: string) => void;
  onComments: (id: string) => void;
  onPlay: (id: string) => void;
}

function formatCount(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}k` : String(n);
}

function GameCard({
  game,
  height,
  bottomInset,
  liked,
  likeCount,
  commentCount,
  onLike,
  onComments,
  onPlay,
}: Props) {
  return (
    <View style={[styles.card, { height }]}>
      <CoverArt cover={game.cover} />

      {/* Degradado inferior simulado con bandas (sin dependencias extra) */}
      <View style={styles.fade} pointerEvents="none">
        <View style={[styles.band, { opacity: 0.25 }]} />
        <View style={[styles.band, { opacity: 0.5 }]} />
        <View style={[styles.band, { opacity: 0.75 }]} />
        <View style={[styles.bandSolid]} />
      </View>

      {/* Acciones laterales */}
      <View style={[styles.actions, { bottom: bottomInset + 190 }]}>
        <Pressable
          onPress={() => onLike(game.id)}
          style={styles.actionBtn}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={liked ? 'Quitar me gusta' : 'Me gusta'}
        >
          <View style={[styles.actionCircle, liked && styles.actionCircleLiked]}>
            <Text style={[styles.actionIcon, { color: liked ? colors.like : colors.text }]}>
              {liked ? '♥' : '♡'}
            </Text>
          </View>
          <Text style={styles.actionLabel}>{formatCount(likeCount)}</Text>
        </Pressable>

        <Pressable
          onPress={() => onComments(game.id)}
          style={styles.actionBtn}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Ver comentarios"
        >
          <View style={styles.actionCircle}>
            <Text style={styles.actionIcon}>💬</Text>
          </View>
          <Text style={styles.actionLabel}>{formatCount(commentCount)}</Text>
        </Pressable>
      </View>

      {/* Información y PLAY */}
      <View style={[styles.info, { paddingBottom: bottomInset + 20 }]}>
        <Text style={styles.dev}>@{game.developer}</Text>
        <Text style={styles.title} numberOfLines={1}>
          {game.title}
        </Text>
        <Text style={styles.tagline} numberOfLines={2}>
          {game.tagline}
        </Text>
        <View style={styles.tags}>
          {game.tags.map((t) => (
            <View key={t} style={[styles.tag, { borderColor: game.cover.accent }]}>
              <Text style={[styles.tagText, { color: game.cover.accent }]}>{t}</Text>
            </View>
          ))}
        </View>
        <Pressable
          onPress={() => onPlay(game.id)}
          style={({ pressed }) => [styles.play, pressed && styles.playPressed]}
          accessibilityRole="button"
          accessibilityLabel={`Jugar ${game.title}`}
        >
          <Text style={styles.playIcon}>▶</Text>
          <Text style={styles.playText}>PLAY</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default memo(GameCard);

const styles = StyleSheet.create({
  card: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: colors.bg,
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '55%',
  },
  band: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  bandSolid: {
    flex: 2.2,
    backgroundColor: colors.bg,
  },
  actions: {
    position: 'absolute',
    right: 14,
    alignItems: 'center',
    gap: 18,
  },
  actionBtn: {
    alignItems: 'center',
    gap: 4,
  },
  actionCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: 'rgba(22,20,31,0.75)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionCircleLiked: {
    borderColor: colors.like,
    backgroundColor: 'rgba(255,61,127,0.15)',
  },
  actionIcon: {
    fontSize: 24,
    color: colors.text,
  },
  actionLabel: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  info: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingRight: 88,
  },
  dev: {
    color: colors.textDim,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  title: {
    color: colors.text,
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  tagline: {
    color: colors.textDim,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 6,
  },
  tags: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  tag: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  play: {
    marginTop: 18,
    marginRight: -68, // el botón ocupa todo el ancho, por debajo de las acciones
    height: 60,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  playPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  playIcon: {
    color: colors.accentText,
    fontSize: 20,
    fontWeight: '900',
  },
  playText: {
    color: colors.accentText,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 2,
  },
});
