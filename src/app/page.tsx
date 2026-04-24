import Header from "@/components/Header";
import CreateForm from "@/components/CreateForm";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <p className="text-6xl mb-4">🎂</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-4 tracking-tight">
            생일 롤링페이퍼
          </h1>
          <p className="text-lg text-gray-500 max-w-sm mx-auto leading-relaxed">
            소중한 사람의 생일에<br />
            친구들과 함께 따뜻한 메시지를 모아보세요
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-sm border border-white/50 p-8 max-w-md mx-auto">
          <h2 className="text-xl font-semibold text-gray-800 mb-6 text-center">
            롤링페이퍼 만들기
          </h2>
          <CreateForm />
        </div>

        <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto">
          <div className="text-center p-6 bg-white/50 backdrop-blur-sm rounded-2xl">
            <p className="text-3xl mb-3">✏️</p>
            <h3 className="font-semibold text-gray-800">롤링페이퍼 생성</h3>
            <p className="text-sm text-gray-500 mt-1 leading-relaxed">생일인 사람의 이름을<br/>입력하세요</p>
          </div>
          <div className="text-center p-6 bg-white/50 backdrop-blur-sm rounded-2xl">
            <p className="text-3xl mb-3">🔗</p>
            <h3 className="font-semibold text-gray-800">링크 공유</h3>
            <p className="text-sm text-gray-500 mt-1 leading-relaxed">친구들에게<br/>링크를 보내세요</p>
          </div>
          <div className="text-center p-6 bg-white/50 backdrop-blur-sm rounded-2xl">
            <p className="text-3xl mb-3">💝</p>
            <h3 className="font-semibold text-gray-800">메시지 확인</h3>
            <p className="text-sm text-gray-500 mt-1 leading-relaxed">모인 메시지를<br/>함께 확인하세요</p>
          </div>
        </div>
      </main>
    </div>
  );
}
