'use client';

import { MESSAGE_COLORS } from '@/lib/constants';

interface Props {
  selected: string;
  onChange: (color: string) => void;
}

export default function ColorPicker({ selected, onChange }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {MESSAGE_COLORS.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onChange(color)}
          className={`w-8 h-8 rounded-full border-2 transition-all ${
            selected === color
              ? 'border-gray-800 scale-110 shadow-md'
              : 'border-transparent hover:border-gray-300'
          }`}
          style={{ backgroundColor: color }}
          aria-label={`색상 ${color}`}
        />
      ))}
    </div>
  );
}
