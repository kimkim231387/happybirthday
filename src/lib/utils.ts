import { customAlphabet } from 'nanoid';

const generateSlug = customAlphabet(
  'abcdefghjkmnpqrstuvwxyz23456789',
  6
);

export { generateSlug };

export function normalizeWhitespace(input: string): string {
  return input.trim().replace(/\s+/g, ' ');
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${month}/${day} ${hours}:${minutes}`;
}
