export const MESSAGE_COLORS = [
  '#E8F5E9', // Soft green (like reference)
  '#FFF9C4', // Lemon
  '#F8BBD0', // Pink
  '#BBDEFB', // Blue
  '#D1C4E9', // Lavender
  '#FFE0B2', // Peach
  '#B2EBF2', // Cyan
  '#F0F4C3', // Lime
  '#FFCCBC', // Salmon
  '#FFF3E0', // Warm cream
] as const;

export const CARD_STYLES = [
  { id: 'basic', name: '기본', emoji: '😊' },
  { id: 'ribbon', name: '리본', emoji: '🎀' },
  { id: 'bubble', name: '말풍선', emoji: '💬' },
  { id: 'stamp', name: '우표', emoji: '📮' },
  { id: 'heart', name: '하트', emoji: '💖' },
  { id: 'sparkle', name: '반짝', emoji: '✨' },
] as const;

export const CARD_STYLE_IDS = CARD_STYLES.map((s) => s.id);

export const LIMITS = {
  RECIPIENT_NAME_MAX: 50,
  AUTHOR_NAME_MAX: 30,
  CONTENT_MAX: 500,
  SLUG_LENGTH: 6,
  IMAGE_MAX_SIZE: 5 * 1024 * 1024, // 5MB
} as const;
