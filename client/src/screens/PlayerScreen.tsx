import { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import type { Game } from '../data/games';
import { colors, radius } from '../theme';

interface Props {
  game: Game;
  onBack: () => void;
}

// Origen ficticio para el HTML inline: da al juego un origen estable (localStorage para el récord).
const BASE_URL = 'https://indieloop.local/';

/**
 * Monta UNA WebView con el juego. Al volver al feed, App desmonta esta pantalla
 * y con ella la WebView, liberando su memoria.
 */
export default function PlayerScreen({ game, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  // Botón atrás de Android → volver al feed
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack();
      return true;
    });
    return () => sub.remove();
  }, [onBack]);

  // Solo se permite el documento del propio juego: nada de navegar a otros sitios.
  const onShouldStart = (req: WebViewNavigation) =>
    req.url.startsWith(BASE_URL) || req.url.startsWith('about:') || req.url.startsWith('data:');

  const retry = () => {
    setFailed(false);
    setLoading(true);
    setAttempt((a) => a + 1);
  };

  return (
    <View style={styles.root}>
      <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Volver al feed"
        >
          <Text style={styles.backText}>←  Feed</Text>
        </Pressable>
        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {game.title}
          </Text>
          <Text style={styles.dev}>@{game.developer}</Text>
        </View>
        <View style={styles.barSpacer} />
      </View>

      <View style={[styles.stage, { paddingBottom: insets.bottom }]}>
        {!failed && Platform.OS === 'web' && (
          <iframe
            key={`${game.id}-${attempt}`}
            srcDoc={game.html}
            sandbox="allow-scripts"
            title={game.title}
            onLoad={() => setLoading(false)}
            style={{ flex: 1, width: '100%', height: '100%', border: 0, background: colors.bg }}
          />
        )}
        {!failed && Platform.OS !== 'web' && (
          <WebView
            key={`${game.id}-${attempt}`}
            source={{ html: game.html, baseUrl: BASE_URL }}
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={onShouldStart}
            setSupportMultipleWindows={false}
            javaScriptEnabled
            domStorageEnabled
            allowFileAccess={false}
            mixedContentMode="never"
            androidLayerType="hardware"
            scrollEnabled={false}
            bounces={false}
            overScrollMode="never"
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            textZoom={100}
            style={styles.webview}
            containerStyle={styles.webview}
            onLoadEnd={() => setLoading(false)}
            onError={() => setFailed(true)}
            onRenderProcessGone={() => setFailed(true)}
          />
        )}

        {loading && !failed && (
          <View style={styles.center} pointerEvents="none">
            <ActivityIndicator size="large" color={game.cover.accent} />
          </View>
        )}

        {failed && (
          <View style={styles.center}>
            <Text style={styles.failTitle}>El juego se detuvo</Text>
            <Text style={styles.failText}>Puede deberse a poca memoria en el teléfono.</Text>
            <Pressable onPress={retry} style={styles.retry} accessibilityRole="button">
              <Text style={styles.retryText}>Reintentar</Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 10,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  back: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    minWidth: 92,
  },
  backText: {
    color: colors.text,
    fontWeight: '800',
    fontSize: 15,
  },
  titleWrap: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  dev: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  barSpacer: {
    minWidth: 92,
  },
  stage: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  webview: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  center: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  failTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  failText: {
    color: colors.textDim,
    marginTop: 6,
    textAlign: 'center',
  },
  retry: {
    marginTop: 18,
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    paddingHorizontal: 28,
    paddingVertical: 12,
  },
  retryText: {
    color: colors.accentText,
    fontWeight: '900',
    fontSize: 16,
  },
});
