import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { generateSlug, normalizeWhitespace } from '@/lib/utils';
import { LIMITS } from '@/lib/constants';
import type { CreatePaperResponse, ApiError } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const recipientName = normalizeWhitespace(body.recipientName ?? '');

    if (!recipientName) {
      return NextResponse.json<ApiError>(
        { error: '받는 사람의 이름을 입력해주세요.' },
        { status: 400 }
      );
    }
    if (recipientName.length > LIMITS.RECIPIENT_NAME_MAX) {
      return NextResponse.json<ApiError>(
        { error: `이름은 ${LIMITS.RECIPIENT_NAME_MAX}자 이하로 입력해주세요.` },
        { status: 400 }
      );
    }

    const supabase = createServerSupabaseClient();
    let slug: string = '';
    let created = false;

    for (let attempts = 0; attempts < 3; attempts++) {
      slug = generateSlug();
      const { error } = await supabase
        .from('rolling_papers')
        .insert({ slug, recipient_name: recipientName });

      if (!error) {
        created = true;
        break;
      }

      if (error.code === '23505') continue;
      throw error;
    }

    if (!created) {
      return NextResponse.json<ApiError>(
        { error: '슬러그 생성에 실패했습니다. 다시 시도해주세요.' },
        { status: 500 }
      );
    }

    return NextResponse.json<CreatePaperResponse>({ slug }, { status: 201 });
  } catch (error) {
    console.error('Failed to create paper:', error);
    return NextResponse.json<ApiError>(
      { error: '롤링페이퍼 생성에 실패했습니다.' },
      { status: 500 }
    );
  }
}
