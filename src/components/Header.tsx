import Link from 'next/link';

export default function Header() {
  return (
    <header className="border-b border-orange-100/50 bg-white/60 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-orange-500 hover:text-orange-600 transition-colors">
          🎂 롤링페이퍼
        </Link>
        <p className="text-sm text-gray-400">마음을 전해보세요</p>
      </div>
    </header>
  );
}
