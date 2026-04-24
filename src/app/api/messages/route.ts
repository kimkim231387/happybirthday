import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { normalizeWhitespace } from '@/lib/utils';
import { LIMITS, MESSAGE_COLORS, CARD_STYLE_IDS } from '@/lib/constants';
import type { CreateMessageResponse, ApiError } from '@/types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const authorName = normalizeWhitespace(body.authorName ?? '');
    const content = normalizeWhitespace(body.content ?? '');
    const color = body.color ?? MESSAGE_COLORS[0];
    const style = body.style ?? 'basic';
    const imageUrl = body.imageUrl ?? null;

    if (!authorName) {
      return NextResponse.json<ApiError>(
        { error: '이름을 입력해주세요.' },
        { status: 400 }
      );
    }
    if (authorName.length > LIMITS.AUTHOR_NAME_MAX) {
      return NextResponse.json<ApiError>(
        { error: `이름은 ${LIMITS.AUTHOR_NAME_MAX}자 이하로 입력해주세요.` },
        { status: 400 }
      );
    }
    if (!content) {
      return NextResponse.json<ApiError>(
        { error: '메시지를 입력해주세요.' },
        { status: 400 }
      );
    }
    if (content.length > LIMITS.CONTENT_MAX) {
      return NextResponse.json<ApiError>(
        { error: `메시지는 ${LIMITS.CONTENT_MAX}자 이하로 입력해주세요.` },
        { status: 400 }
      );
    }
    if (!(MESSAGE_COLORS as readonly string[]).includes(color)) {
      return NextResponse.json<ApiError>(
        { error: '유효하지 않은 색상입니다.' },
        { status: 400 }
      );
    }
    if (!body.rollingPaperId) {
      return NextResponse.json<ApiError>(
        { error: '롤링페이퍼 ID가 필요합니다.' },
        { status: 400 }
      );
    }
    if (!UUID_REGEX.test(body.rollingPaperId)) {
      return NextResponse.json<ApiError>(
        { error: '잘못된 롤링페이퍼 ID 형식입니다.' },
        { status: 400 }
      );
    }
    if (!CARD_STYLE_IDS.includes(style)) {
      return NextResponse.json<ApiError>(
        { error: '유효하지 않은 카드 스타일입니다.' },
        { status: 400 }
      );
    }
    if (imageUrl && !imageUrl.startsWith(process.env.NEXT_PUBLIC_SUPABASE_URL + '/storage/')) {
      return NextResponse.json<ApiError>(
        { error: '잘못된 이미지 URL입니다.' },
        { status: 400 }
      );
    }

    const supabase = createServerSupabaseClient();

    const { data, error } = await supabase
      .from('messages')
      .insert({
        rolling_paper_id: body.rollingPaperId,
        author_name: authorName,
        content,
        color,
        style,
        image_url: imageUrl,
      })
      .select('id')
      .single();

    if (error) {
      if (error.code === '23503') {
        return NextResponse.json<ApiError>(
          { error: '존재하지 않는 롤링페이퍼입니다.' },
          { status: 404 }
        );
      }
      throw error;
    }

    return NextResponse.json<CreateMessageResponse>(
      { id: data.id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to create message:', error);
    return NextResponse.json<ApiError>(
      { error: '메시지 저장에 실패했습니다.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const messageId = body.messageId;

    if (!messageId || !UUID_REGEX.test(messageId)) {
      return NextResponse.json<ApiError>(
        { error: '잘못된 메시지 ID입니다.' },
        { status: 400 }
      );
    }

    const content = normalizeWhitespace(body.content ?? '');
    const color = body.color;
    const style = body.style;

    if (!content) {
      return NextResponse.json<ApiError>(
        { error: '메시지를 입력해주세요.' },
        { status: 400 }
      );
    }
    if (content.length > LIMITS.CONTENT_MAX) {
      return NextResponse.json<ApiError>(
        { error: `메시지는 ${LIMITS.CONTENT_MAX}자 이하로 입력해주세요.` },
        { status: 400 }
      );
    }
    if (color && !(MESSAGE_COLORS as readonly string[]).includes(color)) {
      return NextResponse.json<ApiError>(
        { error: '유효하지 않은 색상입니다.' },
        { status: 400 }
      );
    }
    if (style && !CARD_STYLE_IDS.includes(style)) {
      return NextResponse.json<ApiError>(
        { error: '유효하지 않은 카드 스타일입니다.' },
        { status: 400 }
      );
    }

    const supabase = createServerSupabaseClient();

    const updateFields: Record<string, string> = { content };
    if (color) updateFields.color = color;
    if (style) updateFields.style = style;

    const { data, error } = await supabase
      .from('messages')
      .update(updateFields)
      .eq('id', messageId)
      .select('*')
      .single();

    if (error || !data) {
      return NextResponse.json<ApiError>(
        { error: '메시지를 찾을 수 없습니다.' },
        { status: 404 }
      );
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Failed to update message:', error);
    return NextResponse.json<ApiError>(
      { error: '메시지 수정에 실패했습니다.' },
      { status: 500 }
    );
  }
}
