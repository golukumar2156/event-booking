import type { BadgeTone } from '../components/ui/Badge';
import type { Category } from '../types';

export const CATEGORY_META: Record<Category, { label: string; tone: BadgeTone }> = {
  CONCERT: { label: 'Concert', tone: 'stamp' },
  CONFERENCE: { label: 'Conference', tone: 'violet' },
  SPORTS: { label: 'Sports', tone: 'mint' },
  THEATRE: { label: 'Theatre', tone: 'plum' },
};
