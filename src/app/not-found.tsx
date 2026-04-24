import Link from 'next/link';
import Header from '@/components/Header';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50 to-orange-50">
      <Header />
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
        <p className="text-6xl mb-4">🎂</p>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">페이지를 찾을 수 없어요</h2>
        <p className="text-gray-500 mb-6">존재하지 않는 롤링페이퍼입니다.</p>
        <Link
          href="/"
          className="px-6 py-3 bg-pink-500 text-white rounded-full font-medium
                     hover:bg-pink-600 transition-colors"
        >
          새 롤링페이퍼 만들기
        </Link>
      </div>
    </div>
  );
}
