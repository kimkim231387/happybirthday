'use client';

import { useState } from 'react';

interface Props {
  slug: string;
  recipientName: string;
}

export default function ShareButton({ slug, recipientName }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const shareUrl = `${window.location.origin}/${slug}/write`;
    const shareText = `${recipientName}님에게 생일 축하 메시지를 남겨주세요!`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${recipientName}님의 생일 롤링페이퍼`,
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled - fall through to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={handleShare}
      className="px-6 py-3 bg-white border-2 border-pink-300 text-pink-600
                 rounded-full font-medium hover:bg-pink-50 transition-colors cursor-pointer"
    >
      {copied ? '✅ 링크 복사됨!' : '🔗 친구에게 공유하기'}
    </button>
  );
}
