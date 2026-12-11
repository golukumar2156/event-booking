/** Prisma's `contains` on MongoDB becomes an unescaped regex, so user text must be escaped. */
export const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
