import { ticTacToeHtml } from '../games/ticTacToe';
import { snakeHtml } from '../games/snake';
import { dinoJumpHtml } from '../games/dinoJump';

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
    id: 'tic-tac-toe',
    title: 'Tic-Tac-Toe',
    developer: 'gridminds',
    tagline: 'El clásico tres en raya contra una IA con carácter. ¿Cuántas seguidas le ganas?',
    tags: ['Estrategia', 'Clásico'],
    likes: 1284,
    cover: { bg: '#071A24', accent: '#38E8FF', accent2: '#FF3D7F', glyph: '❌' },
    html: ticTacToeHtml,
    comments: [
      { id: 'c1', author: 'luna_plays', body: 'La IA a veces se despista y ahí aprovecho 😏', ago: '2 h' },
      { id: 'c2', author: 'retroRafa', body: 'Racha de 7. ¿Alguien la supera?', ago: '5 h' },
      { id: 'c3', author: 'gamedev_ana', body: 'Me encantaría un modo para dos jugadores.', ago: '1 d' },
    ],
  },
  {
    id: 'snake',
    title: 'Snake',
    developer: 'tinyloops',
    tagline: 'Desliza, come y crece. El gusanito de siempre, rediseñado para el pulgar.',
    tags: ['Arcade', 'Retro'],
    likes: 862,
    cover: { bg: '#121A07', accent: '#B8FF3C', accent2: '#FF3D7F', glyph: '🐍' },
    html: snakeHtml,
    comments: [
      { id: 'c1', author: 'sofi.exe', body: 'Los controles deslizando funcionan genial.', ago: '1 h' },
      { id: 'c2', author: 'marco_dev', body: 'A partir de 30 se pone rapidísimo.', ago: '8 h' },
      { id: 'c3', author: 'pixel_pau', body: 'Nostalgia pura del móvil de mi papá 😂', ago: '3 d' },
      { id: 'c4', author: 'kiko_8bit', body: 'Récord: 52. Superadlo 😎', ago: '4 d' },
    ],
  },
  {
    id: 'dino-jump',
    title: 'Dino Jump',
    developer: 'nightrunner',
    tagline: 'Corre sin parar bajo las estrellas y salta los cristales. Un toque, un salto.',
    tags: ['Runner', 'Reflejos'],
    likes: 2051,
    cover: { bg: '#170B26', accent: '#FFB13C', accent2: '#B57BFF', glyph: '🦖' },
    html: dinoJumpHtml,
    comments: [
      { id: 'c1', author: 'torre_infinita', body: 'El cielo estrellado le queda precioso.', ago: '30 min' },
      { id: 'c2', author: 'nacho.gg', body: 'Los cristales dobles me matan siempre.', ago: '4 h' },
      { id: 'c3', author: 'valeria_ux', body: 'Muy fluido incluso en mi teléfono viejo.', ago: '1 d' },
      { id: 'c4', author: 'dani_speedrun', body: 'Llegué a 410. El ritmo sube justo cuando debe.', ago: '2 d' },
      { id: 'c5', author: 'cami_indie', body: '¿Habrá power-ups? 🙏', ago: '4 d' },
    ],
  },
];
