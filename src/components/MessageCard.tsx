'use client';

import { useState } from 'react';
import Image from 'next/image';
import { formatDate } from '@/lib/utils';
import { MESSAGE_COLORS, CARD_STYLES } from '@/lib/constants';
import type { Message } from '@/types';

interface Props {
  message: Message;
  onUpdate?: (updated: Message) => void;
}

const STYLE_AVATARS: Record<string, string> = {
  basic: '😊',
  ribbon: '🎀',
  bubble: '💬',
  stamp: '📮',
  heart: '💖',
  sparkle: '✨',
};

function getCardStyle(style: string) {
  const base = 'relative rounded-2xl p-5 mb-4 break-inside-avoid transition-all hover:translate-y-[-2px] hover:shadow-lg';

  switch (style) {
    case 'ribbon':
      return `${base} border-2 border-dashed border-pink-300/60 shadow-sm`;
    case 'bubble':
      return `${base} rounded-3xl shadow-sm`;
    case 'stamp':
      return `${base} border-4 border-white shadow-md outline-2 outline-dashed outline-gray-200`;
    case 'heart':
      return `${base} border-2 border-pink-200 shadow-md shadow-pink-100/50`;
    case 'sparkle':
      return `${base} ring-2 ring-yellow-200/70 ring-offset-2 ring-offset-amber-50 shadow-md`;
    default:
      return `${base} shadow-sm`;
  }
}

export default function MessageCard({ message, onUpdate }: Props) {
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(message.content);
  const [color, setColor] = useState(message.color);
  const [style, setStyle] = useState(message.style);
  const [saving, setSaving] = useState(false);

  const avatar = STYLE_AVATARS[editing ? style : message.style] || '😊';
  const cardClass = getCardStyle(editing ? style : message.style);

  const handleSave = async () => {
    if (!content.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageId: message.id,
          content: content.trim(),
          color,
          style,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || '수정에 실패했습니다.');
        return;
      }
      const updated = await res.json();
      onUpdate?.(updated);
      setEditing(false);
    } catch {
      alert('수정에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setContent(message.content);
    setColor(message.color);
    setStyle(message.style);
    setEditing(false);
  };

  return (
    <div
      className={cardClass}
      style={{ backgroundColor: editing ? color : message.color }}
    >
      {/* Header: name + avatar + edit button */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[15px] font-semibold text-gray-700">
          {message.author_name}
        </span>
        <div className="flex items-center gap-2">
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="text-xs text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
              title="수정"
            >
              수정
            </button>
          )}
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center text-lg"
            style={{ backgroundColor: `${editing ? color : message.color}dd` }}
          >
            {avatar}
          </span>
        </div>
      </div>

      {/* Decorations */}
      {(editing ? style : message.style) === 'sparkle' && (
        <span className="absolute top-2 right-14 text-sm animate-pulse">✨</span>
      )}
      {(editing ? style : message.style) === 'heart' && (
        <div className="flex gap-0.5 mb-1 text-[10px] opacity-60">
          {'💕💕💕💕💕'.split('').map((h, i) => <span key={i}>{h}</span>)}
        </div>
      )}

      {/* Image */}
      {message.image_url && (
        <div className="mb-3 rounded-xl overflow-hidden relative" style={{ minHeight: 120 }}>
          <Image
            src={message.image_url}
            alt="첨부 이미지"
            width={400}
            height={300}
            className="w-full h-auto max-h-52 object-cover"
            loading="lazy"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        </div>
      )}

      {editing ? (
        <>
          {/* Edit: content */}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full bg-white/60 rounded-xl p-3 text-[15px] text-gray-800
                       leading-7 tracking-wide resize-none border border-gray-200
                       focus:outline-none focus:ring-2 focus:ring-orange-300"
            rows={4}
            maxLength={500}
          />

          {/* Edit: color */}
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-1">색상</p>
            <div className="flex flex-wrap gap-1.5">
              {MESSAGE_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer
                    ${color === c ? 'border-gray-600 scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Edit: style */}
          <div className="mt-3">
            <p className="text-xs text-gray-500 mb-1">스타일</p>
            <div className="flex flex-wrap gap-1.5">
              {CARD_STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  className={`px-2 py-1 text-xs rounded-full border transition-colors cursor-pointer
                    ${style === s.id
                      ? 'border-gray-600 bg-white/80 font-semibold'
                      : 'border-gray-200 bg-white/40'}`}
                >
                  {s.emoji} {s.name}
                </button>
              ))}
            </div>
          </div>

          {/* Edit: actions */}
          <div className="flex justify-end gap-2 mt-3">
            <button
              onClick={handleCancel}
              disabled={saving}
              className="px-4 py-1.5 text-sm text-gray-500 hover:text-gray-700
                         transition-colors cursor-pointer"
            >
              취소
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !content.trim()}
              className="px-4 py-1.5 text-sm bg-orange-500 text-white rounded-full
                         hover:bg-orange-600 disabled:bg-orange-300 transition-colors cursor-pointer"
            >
              {saving ? '저장 중...' : '저장'}
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Content */}
          <p className="text-[15px] text-gray-800 whitespace-pre-wrap leading-7 tracking-wide">
            {message.content}
          </p>

          {/* Timestamp */}
          <div className="mt-3 text-right">
            <span className="text-xs text-gray-400">
              {formatDate(message.created_at)}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
