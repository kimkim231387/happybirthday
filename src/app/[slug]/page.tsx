import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { cache } from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import MessageGrid from "@/components/MessageGrid";
import ShareButton from "@/components/ShareButton";
import Header from "@/components/Header";
import PdfExportButton from "@/components/PdfExportButton";
import Link from "next/link";

export const revalidate = 30;

type Props = {
  params: Promise<{ slug: string }>;
};

// React.cache deduplicates these calls within a single request
// generateMetadata + page component share the same cached result
const getPaper = cache(async (slug: string) => {
  const supabase = createServerSupabaseClient();
  return supabase
    .from("rolling_papers")
    .select("*")
    .eq("slug", slug)
    .single();
});

const getMessages = cache(async (paperId: string) => {
  const supabase = createServerSupabaseClient();
  return supabase
    .from("messages")
    .select("*")
    .eq("rolling_paper_id", paperId)
    .order("created_at", { ascending: true });
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { data: paper } = await getPaper(slug);

  if (!paper) return { title: "롤링페이퍼" };

  return {
    title: `${paper.recipient_name}님의 롤링페이퍼`,
    description: `${paper.recipient_name}님에게 생일 축하 메시지를 남겨주세요!`,
    openGraph: {
      title: `${paper.recipient_name}님의 생일 롤링페이퍼 🎂`,
      description: "친구들이 남긴 따뜻한 메시지를 확인하세요!",
    },
  };
}

export default async function RollingPaperPage({ params }: Props) {
  const { slug } = await params;

  const { data: paper, error: paperError } = await getPaper(slug);

  if (paperError || !paper) {
    notFound();
  }

  const { data: messages } = await getMessages(paper.id);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800">
            {paper.recipient_name}님의 생일을 축하해요! 🎉
          </h1>
          <p className="text-gray-500 mt-2">
            {messages?.length ?? 0}개의 메시지가 도착했어요
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-8">
          <ShareButton slug={paper.slug} recipientName={paper.recipient_name} />
          <Link
            href={`/${paper.slug}/write`}
            className="px-6 py-3 bg-pink-500 text-white rounded-full
                       font-medium hover:bg-pink-600 transition-colors"
          >
            메시지 남기기 ✏️
          </Link>
          {(messages?.length ?? 0) > 0 && (
            <PdfExportButton paper={paper} messages={messages ?? []} />
          )}
        </div>

        <MessageGrid messages={messages ?? []} />
      </main>
    </div>
  );
}
