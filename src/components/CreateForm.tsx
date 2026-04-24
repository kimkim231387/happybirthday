'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LIMITS } from '@/lib/constants';

export default function CreateForm() {
  const router = useRouter();
  const [recipientName, setRecipientName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = recipientName.trim();

    if (!name) {
      setError('이름을 입력해주세요.');
      return;
    }
    if (name.length > LIMITS.RECIPIENT_NAME_MAX) {
      setError(`이름은 ${LIMITS.RECIPIENT_NAME_MAX}자 이하로 입력해주세요.`);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/papers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipientName: name }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || '생성에 실패했습니다.');
      }

      const { slug } = await res.json();
      router.push(`/${slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '오류가 발생했습니다.');
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto space-y-4">
      <div>
        <label htmlFor="recipientName" className="block text-sm font-medium text-gray-700 mb-1">
          생일인 사람의 이름
        </label>
        <input
          id="recipientName"
          type="text"
          value={recipientName}
          onChange={(e) => setRecipientName(e.target.value)}
          placeholder="예: 홍길동"
          maxLength={LIMITS.RECIPIENT_NAME_MAX}
          className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-pink-400
                     focus:ring-2 focus:ring-pink-100 outline-none transition-all text-gray-800"
          disabled={loading}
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
        {loading ? '만드는 중...' : '롤링페이퍼 만들기 🎉'}
      </button>
    </form>
  );
}
