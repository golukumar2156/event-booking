import type { Category } from '../../types';
import { CATEGORY_META } from '../../utils/category';
import { Badge } from '../ui/Badge';

export function CategoryBadge({ category }: { category: Category }) {
  const meta = CATEGORY_META[category];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}
