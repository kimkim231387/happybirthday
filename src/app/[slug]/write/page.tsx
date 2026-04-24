import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import MessageForm from "@/components/MessageForm";
import Header from "@/components/Header";
import Link from "next/link";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createServerSupabaseClient();
  const { data: paper } = await supabase
    .from("rolling_papers")
    .select("recipient_name")
    .eq("slug", slug)
    .single();

  if (!paper) return { title: "롤링페이퍼" };

  return {
    title: `${paper.recipient_name}님에게 메시지 남기기`,
    description: `${paper.recipient_name}님의 생일을 축하하는 메시지를 남겨주세요!`,
  };
}

export default async function WritePage({ params }: Props) {
  const { slug } = await params;
  const supabase = createServerSupabaseClient();

  const { data: paper, error } = await supabase
    .from("rolling_papers")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !paper) {
    notFound();
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-lg mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            {paper.recipient_name}님에게 메시지 남기기 💌
          </h1>
          <p className="text-gray-500 mt-2">
            따뜻한 생일 축하 메시지를 작성해주세요
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-6">
          <MessageForm rollingPaperId={paper.id} slug={paper.slug} />
        </div>

        <div className="text-center mt-6">
          <Link
            href={`/${paper.slug}`}
            className="text-pink-500 hover:text-pink-600 text-sm"
          >
            ← 롤링페이퍼로 돌아가기
          </Link>
        </div>
      </main>
    </div>
  );
}
