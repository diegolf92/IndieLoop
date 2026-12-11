import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Game } from '../data/games';

interface Props {
  cover: Game['cover'];
}

/** Portada estilizada hecha solo con vistas: sin imágenes, sin animaciones. */
function CoverArt({ cover }: Props) {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: cover.bg }]}>
      <View style={[styles.ring, styles.ringLg, { borderColor: cover.accent }]} />
      <View style={[styles.ring, styles.ringMd, { borderColor: cover.accent2 }]} />
      <View style={[styles.diamond, { backgroundColor: cover.accent }]} />
      <View style={[styles.dot, { backgroundColor: cover.accent2 }]} />
      <View style={styles.glyphWrap}>
        <View style={[styles.glow, { backgroundColor: cover.accent }]} />
        <Text style={styles.glyph}>{cover.glyph}</Text>
      </View>
    </View>
  );
}

export default memo(CoverArt);

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.35,
  },
  ringLg: {
    width: 420,
    height: 420,
    borderWidth: 2,
    top: -90,
    right: -170,
  },
  ringMd: {
    width: 240,
    height: 240,
    borderWidth: 2,
    top: 180,
    left: -120,
  },
  diamond: {
    position: 'absolute',
    width: 70,
    height: 70,
    top: 110,
    left: 40,
    opacity: 0.18,
    transform: [{ rotate: '45deg' }],
    borderRadius: 10,
  },
  dot: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    top: 150,
    right: 70,
    opacity: 0.8,
  },
  glyphWrap: {
    position: 'absolute',
    top: '22%',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    width: 200,
    height: 200,
  },
  glow: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    opacity: 0.16,
  },
  glyph: {
    fontSize: 110,
  },
});
