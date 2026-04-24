'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { LIMITS, MESSAGE_COLORS, CARD_STYLE_IDS } from '@/lib/constants';
import ColorPicker from './ColorPicker';
import CardStylePicker from './CardStylePicker';

interface Props {
  rollingPaperId: string;
  slug: string;
}

export default function MessageForm({ rollingPaperId, slug }: Props) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [authorName, setAuthorName] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState<string>(MESSAGE_COLORS[0]);
  const [style, setStyle] = useState('basic');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > LIMITS.IMAGE_MAX_SIZE) {
      setError('이미지는 5MB 이하만 업로드 가능합니다.');
      return;
    }

    if (!file.type.startsWith('image/')) {
      setError('이미지 파일만 업로드 가능합니다.');
      return;
    }

    setImageFile(file);
    setError('');

    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  function removeImage() {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = authorName.trim() || '익명';
    const msg = content.trim();

    if (!msg) {
      setError('메시지를 입력해주세요.');
      return;
    }
    if (msg.length > LIMITS.CONTENT_MAX) {
      setError(`메시지는 ${LIMITS.CONTENT_MAX}자 이하로 입력해주세요.`);
      return;
    }

    setLoading(true);
    setError('');

    try {
      let imageUrl: string | null = null;

      // Upload image first if exists
      if (imageFile) {
        const formData = new FormData();
        formData.append('file', imageFile);
        formData.append('rollingPaperId', rollingPaperId);

        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (!uploadRes.ok) {
          const data = await uploadRes.json();
          throw new Error(data.error || '이미지 업로드에 실패했습니다.');
        }

        const uploadData = await uploadRes.json();
        imageUrl = uploadData.url;
      }

      // Create message
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rollingPaperId,
          authorName: name,
          content: msg,
          color,
          style,
          imageUrl,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || '메시지 저장에 실패했습니다.');
      }

      router.push(`/${slug}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다.');
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="authorName" className="block text-sm font-medium text-gray-700 mb-1">
          이름 (선택)
        </label>
        <input
          id="authorName"
          type="text"
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          placeholder="익명"
          maxLength={LIMITS.AUTHOR_NAME_MAX}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-400
                     focus:ring-2 focus:ring-pink-100 outline-none transition-all text-gray-800"
          disabled={loading}
        />
      </div>

      <div>
        <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-1">
          축하 메시지
        </label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="생일 축하 메시지를 남겨주세요..."
          maxLength={LIMITS.CONTENT_MAX}
          rows={5}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-400
                     focus:ring-2 focus:ring-pink-100 outline-none transition-all resize-none text-gray-800"
          disabled={loading}
        />
        <p className="text-xs text-gray-400 mt-1 text-right">
          {content.length}/{LIMITS.CONTENT_MAX}
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          카드 색상
        </label>
        <ColorPicker selected={color} onChange={setColor} />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          카드 스타일
        </label>
        <CardStylePicker selected={style} onChange={setStyle} />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          이미지 첨부 (선택)
        </label>
        {imagePreview ? (
          <div className="relative inline-block">
            <img
              src={imagePreview}
              alt="미리보기"
              className="max-h-40 rounded-xl border border-gray-200"
            />
            <button
              type="button"
              onClick={removeImage}
              className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full
                         text-xs flex items-center justify-center hover:bg-red-600 cursor-pointer"
            >
              ✕
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-4 py-2 border-2 border-dashed border-gray-300 rounded-xl text-gray-500
                       hover:border-pink-300 hover:text-pink-500 transition-colors cursor-pointer"
            disabled={loading}
          >
            📷 이미지 추가
          </button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="hidden"
        />
      </div>

      {error && (
        <p className="text-red-500 text-sm">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-pink-500 text-white rounded-xl font-medium
                   hover:bg-pink-600 disabled:bg-pink-300 transition-colors cursor-pointer"
      >
        {loading ? '보내는 중...' : '메시지 남기기 💝'}
      </button>
    </form>
  );
}
