import { neonDodgeHtml } from '../games/neonDodge';
import { tileRushHtml } from '../games/tileRush';
import { stackUpHtml } from '../games/stackUp';

export interface Comment {
  id: string;
  author: string;
  body: string;
  ago: string;
}

export interface Game {
  id: string;
  title: string;
  developer: string;
  tagline: string;
  tags: string[];
  likes: number;
  comments: Comment[];
  /** Arte de portada generado con vistas (sin imágenes: cero descargas, mínima RAM). */
  cover: {
    bg: string;
    accent: string;
    accent2: string;
    glyph: string;
  };
  html: string;
}

// Datos mock locales. Se sustituirán por Supabase más adelante.
export const GAMES: Game[] = [
  {
    id: 'neon-dodge',
    title: 'Neon Dodge',
    developer: 'pixelforge',
    tagline: 'Esquiva la lluvia de neón y atrapa estrellas. ¿Cuánto aguantas?',
    tags: ['Arcade', 'Reflejos'],
    likes: 1284,
    cover: { bg: '#071A24', accent: '#38E8FF', accent2: '#FF3D7F', glyph: '🚀' },
    html: neonDodgeHtml,
    comments: [
      { id: 'c1', author: 'luna_plays', body: 'Llevo 20 minutos intentando pasar de 80 puntos 😭', ago: '2 h' },
      { id: 'c2', author: 'retroRafa', body: 'El control con el dedo se siente súper preciso.', ago: '5 h' },
      { id: 'c3', author: 'gamedev_ana', body: '¿Va a tener jefes finales? Me encantaría.', ago: '1 d' },
      { id: 'c4', author: 'kiko_8bit', body: 'Récord: 143. Superadlo 😎', ago: '2 d' },
    ],
  },
  {
    id: 'tile-rush',
    title: 'Tile Rush',
    developer: 'tinyloops',
    tagline: 'Toca la casilla correcta antes de que se apague. Cada vez más rápido.',
    tags: ['Ritmo', 'Casual'],
    likes: 862,
    cover: { bg: '#121A07', accent: '#B8FF3C', accent2: '#FFD23C', glyph: '🟩' },
    html: tileRushHtml,
    comments: [
      { id: 'c1', author: 'sofi.exe', body: 'Perfecto para jugar en el bus.', ago: '1 h' },
      { id: 'c2', author: 'marco_dev', body: 'A partir de 40 puntos es una locura.', ago: '8 h' },
      { id: 'c3', author: 'pixel_pau', body: 'Me encanta el sonido... ah no, no tiene 😂 ¡Pónganle música!', ago: '3 d' },
    ],
  },
  {
    id: 'stack-up',
    title: 'Stack Up',
    developer: 'blocktide',
    tagline: 'Construye la torre más alta. Un toque, un bloque. Precisión pura.',
    tags: ['Puzzle', 'Precisión'],
    likes: 2051,
    cover: { bg: '#170B26', accent: '#B57BFF', accent2: '#38E8FF', glyph: '🧱' },
    html: stackUpHtml,
    comments: [
      { id: 'c1', author: 'torre_infinita', body: 'Los colores de la torre son preciosos.', ago: '30 min' },
      { id: 'c2', author: 'nacho.gg', body: '¡Encajes perfectos seguidos = dopamina!', ago: '4 h' },
      { id: 'c3', author: 'valeria_ux', body: 'Muy pulido para ser indie. ¿Hay más juegos del estudio?', ago: '1 d' },
      { id: 'c4', author: 'dani_speedrun', body: 'Llegué a 61. El ritmo sube justo cuando debe.', ago: '2 d' },
      { id: 'c5', author: 'cami_indie', body: 'Necesito modo noche infinito 🙏', ago: '4 d' },
    ],
  },
];
