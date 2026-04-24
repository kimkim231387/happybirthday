'use client';

import { CARD_STYLES } from '@/lib/constants';

interface Props {
  selected: string;
  onChange: (style: string) => void;
}

export default function CardStylePicker({ selected, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {CARD_STYLES.map((style) => (
        <button
          key={style.id}
          type="button"
          onClick={() => onChange(style.id)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-sm transition-all ${
            selected === style.id
              ? 'border-pink-400 bg-pink-50 text-pink-700 shadow-sm'
              : 'border-gray-200 text-gray-600 hover:border-gray-300'
          }`}
        >
          <span>{style.emoji}</span>
          <span>{style.name}</span>
        </button>
      ))}
    </div>
  );
}
