import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { LIMITS } from '@/lib/constants';
import type { ApiError } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const rollingPaperId = formData.get('rollingPaperId') as string | null;

    if (!file) {
      return NextResponse.json<ApiError>(
        { error: '파일이 없습니다.' },
        { status: 400 }
      );
    }

    if (!rollingPaperId) {
      return NextResponse.json<ApiError>(
        { error: '롤링페이퍼 ID가 필요합니다.' },
        { status: 400 }
      );
    }

    if (file.size > LIMITS.IMAGE_MAX_SIZE) {
      return NextResponse.json<ApiError>(
        { error: '이미지는 5MB 이하만 업로드 가능합니다.' },
        { status: 400 }
      );
    }

    const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!ALLOWED_MIME.includes(file.type)) {
      return NextResponse.json<ApiError>(
        { error: 'JPG, PNG, GIF, WebP 이미지만 업로드 가능합니다.' },
        { status: 400 }
      );
    }

    const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!UUID_REGEX.test(rollingPaperId)) {
      return NextResponse.json<ApiError>(
        { error: '잘못된 롤링페이퍼 ID 형식입니다.' },
        { status: 400 }
      );
    }

    const supabase = createServerSupabaseClient();

    // Generate unique filename with allowlisted extension
    const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
    const rawExt = (file.name.split('.').pop() || 'jpg').toLowerCase();
    const ext = ALLOWED_EXT.includes(rawExt) ? rawExt : 'jpg';
    const fileName = `${rollingPaperId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    const { error: uploadError } = await supabase.storage
      .from('message-images')
      .upload(fileName, buffer, {
        contentType: file.type,
        cacheControl: '31536000', // 1 year cache
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw uploadError;
    }

    const { data: urlData } = supabase.storage
      .from('message-images')
      .getPublicUrl(fileName);

    return NextResponse.json({ url: urlData.publicUrl }, { status: 201 });
  } catch (error) {
    console.error('Failed to upload image:', error);
    return NextResponse.json<ApiError>(
      { error: '이미지 업로드에 실패했습니다.' },
      { status: 500 }
    );
  }
}
