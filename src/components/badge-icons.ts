
import { ComponentType, SVGProps } from 'react';
import { Gamepad2, Palette, Mic, Music, Feather, Code, Star, Award, Clapperboard, BookOpen } from 'lucide-react';

export const badgeIcons: { [key: string]: ComponentType<SVGProps<SVGSVGElement>> } = {
  'Gamer': Gamepad2,
  'Artist': Palette,
  'Singer': Mic,
  'Dancer': Music,
  'Writer': Feather,
  'Coder': Code,
  'Top Performer': Star,
  'Winner': Award,
  'Movie Buff': Clapperboard,
  'Book Worm': BookOpen,
};
