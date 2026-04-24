'use client';

import { useState, useRef, useCallback } from 'react';
import type { Message, RollingPaper } from '@/types';

interface Props {
  paper: RollingPaper;
  messages: Message[];
}

const AVATAR_EMOJIS = ['😊', '🥰', '😄', '🤗', '😆', '🥳', '😸', '🐰', '🐻', '🐥', '🦊', '🐱'];
const AVATAR_COLORS = ['#C8E6C9', '#BBDEFB', '#F8BBD0', '#FFE0B2', '#D1C4E9', '#B2EBF2', '#FFF9C4', '#FFCCBC'];

function getAvatar(index: number) {
  return {
    emoji: AVATAR_EMOJIS[index % AVATAR_EMOJIS.length],
    color: AVATAR_COLORS[index % AVATAR_COLORS.length],
  };
}

function formatPdfDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}`;
}

export default function PdfExportButton({ paper, messages }: Props) {
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const generatePdf = useCallback(async () => {
    setLoading(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import('html2canvas-pro'),
        import('jspdf'),
      ]);

      const container = containerRef.current;
      if (!container) return;

      // Show the hidden render container
      container.style.display = 'block';
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.top = '0';

      // Wait for images to load
      const imgs = container.querySelectorAll('img');
      await Promise.all(
        Array.from(imgs).map(
          (img) =>
            new Promise<void>((resolve) => {
              if (img.complete) return resolve();
              img.onload = () => resolve();
              img.onerror = () => resolve();
            })
        )
      );

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = 210;
      const pdfHeight = 297;

      // Render each page
      const pages = container.querySelectorAll('[data-pdf-page]');
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i] as HTMLElement;
        const canvas = await html2canvas(page, {
          scale: 2,
          useCORS: true,
          backgroundColor: null,
          width: 794,
          height: 1123,
        });

        const imgData = canvas.toDataURL('image/png');
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      }

      container.style.display = 'none';

      pdf.save(`${paper.recipient_name}님의_롤링페이퍼.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
      alert('PDF 생성에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }, [paper, messages]);

  // Split messages into pages (4 per page - 2x2 grid)
  const messagePages: Message[][] = [];
  for (let i = 0; i < messages.length; i += 4) {
    messagePages.push(messages.slice(i, i + 4));
  }

  return (
    <>
      <button
        onClick={generatePdf}
        disabled={loading}
        className="px-6 py-3 bg-green-500 text-white rounded-full font-medium
                   hover:bg-green-600 disabled:bg-green-300 transition-colors cursor-pointer"
      >
        {loading ? '생성 중...' : '📄 PDF로 저장하기'}
      </button>

      {/* Hidden render container for PDF */}
      <div ref={containerRef} style={{ display: 'none' }}>
        {/* Cover page */}
        <div
          data-pdf-page
          style={{
            width: 794,
            height: 1123,
            background: 'linear-gradient(180deg, #E8F5E9 0%, #FFF9C4 30%, #FFFFFF 50%, #FCE4EC 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: "'Gowun Dodum', sans-serif",
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Floating decorations */}
          <span style={{ position: 'absolute', top: 80, left: 100, fontSize: 32, opacity: 0.5 }}>💚</span>
          <span style={{ position: 'absolute', top: 120, right: 130, fontSize: 18, opacity: 0.4 }}>🌿</span>
          <span style={{ position: 'absolute', top: 300, left: 70, fontSize: 14, opacity: 0.3 }}>🌱</span>
          <span style={{ position: 'absolute', bottom: 180, right: 140, fontSize: 28, opacity: 0.5 }}>💚</span>
          <span style={{ position: 'absolute', bottom: 130, right: 180, fontSize: 20, opacity: 0.3 }}>💚</span>
          <span style={{ position: 'absolute', top: 200, right: 90, fontSize: 16, opacity: 0.3 }}>✨</span>
          <span style={{ position: 'absolute', bottom: 300, left: 110, fontSize: 14, opacity: 0.3 }}>🌸</span>

          {/* Character */}
          <div
            style={{
              width: 140,
              height: 140,
              backgroundColor: '#4CAF50',
              borderRadius: '20px 20px 70px 70px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 64,
              marginBottom: 40,
              position: 'relative',
            }}
          >
            <span style={{ position: 'relative', top: 10 }}>🤗</span>
          </div>

          {/* Title */}
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 36, color: '#333', marginBottom: 8, fontWeight: 'bold' }}>
              {paper.recipient_name}님,
            </p>
            <p style={{ fontSize: 32, color: '#333', fontWeight: 'bold', marginBottom: 24 }}>
              생일 축하해요!
            </p>
            <p style={{ fontSize: 16, color: '#888', marginBottom: 40 }}>
              당신과 함께한 모든 순간이 소중했습니다
            </p>
            <p style={{ fontSize: 16, color: '#4CAF50', fontWeight: 'bold', marginBottom: 8 }}>
              {formatPdfDate(paper.created_at)}
            </p>
            <p style={{ fontSize: 14, color: '#888' }}>
              {messages.length}개의 따뜻한 마음을 담아 💚
            </p>
          </div>
        </div>

        {/* Message pages */}
        {messagePages.map((pageMessages, pageIdx) => (
          <div
            key={pageIdx}
            data-pdf-page
            style={{
              width: 794,
              height: 1123,
              backgroundColor: '#FFFFFF',
              padding: '30px 40px',
              fontFamily: "'Gowun Dodum', sans-serif",
              position: 'relative',
            }}
          >
            {/* Page header */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <p style={{ fontSize: 18, color: '#4CAF50', fontWeight: 'bold' }}>
                🌿 {paper.recipient_name}님에게 보내는 따뜻한 마음들
              </p>
              <div style={{ height: 2, backgroundColor: '#E8F5E9', marginTop: 12 }} />
            </div>

            {/* 2x2 grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 16,
              }}
            >
              {pageMessages.map((msg, msgIdx) => {
                const globalIdx = pageIdx * 4 + msgIdx;
                const avatar = getAvatar(globalIdx);
                return (
                  <div
                    key={msg.id}
                    style={{
                      backgroundColor: msg.color || '#E8F5E9',
                      borderRadius: 16,
                      padding: '20px',
                      borderLeft: '3px solid #C8E6C9',
                      minHeight: 180,
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    {/* Card header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <span style={{ fontSize: 14, fontWeight: 'bold', color: '#333' }}>
                        {msg.author_name}
                      </span>
                      <span
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          backgroundColor: avatar.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 16,
                        }}
                      >
                        {avatar.emoji}
                      </span>
                    </div>

                    {/* Message content */}
                    <p style={{ fontSize: 13, color: '#444', lineHeight: 1.7, flex: 1, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                      {msg.content}
                    </p>

                    {/* Image */}
                    {msg.image_url && (
                      <img
                        src={msg.image_url}
                        alt=""
                        crossOrigin="anonymous"
                        style={{
                          width: '100%',
                          maxHeight: 180,
                          objectFit: 'cover',
                          borderRadius: 12,
                          marginTop: 10,
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
