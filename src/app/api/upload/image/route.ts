import { NextRequest, NextResponse } from 'next/server';
import ImageKit from 'imagekit';
import { createErrorId } from '@/lib/safe-error';
import { resolveRequestId } from '@/lib/server/request';
import { applySecurityHeaders } from '@/lib/server/headers';
import { getRuntimeEnv } from '@/lib/server/runtime-env';
import {
  authorizeUpload,
  parseImageUpload,
  UploadError,
  uploadErrorResponse,
} from '@/lib/server/upload-policy';

export const runtime = 'nodejs';

function getImageKitClient() {
  const publicKey = getRuntimeEnv('NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY');
  const privateKey = getRuntimeEnv('IMAGEKIT_PRIVATE_KEY');
  const urlEndpoint = getRuntimeEnv('NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT');

  if (!publicKey || !privateKey || !urlEndpoint) {
    throw new Error('ImageKit environment variables are not configured');
  }

  // SECURITY: Private keys should NEVER use NEXT_PUBLIC_ prefix as they get exposed to the browser
  return new ImageKit({
    publicKey,
    privateKey,
    urlEndpoint,
  });
}

export async function POST(request: NextRequest) {
  const errorId = createErrorId();
  const requestId = resolveRequestId(request.headers.get('x-request-id'));

  const secureHeaders = new Headers();
  secureHeaders.set('x-request-id', requestId);
  applySecurityHeaders(secureHeaders);
  secureHeaders.set('Cache-Control', 'private, no-store');

  try {
    await authorizeUpload(request);
    const image = await parseImageUpload(request);
    const uploadResponse = await getImageKitClient().upload(image);

    return NextResponse.json(
      { url: uploadResponse.url, fileId: uploadResponse.fileId },
      { headers: secureHeaders }
    );
  } catch (error) {
    if (error instanceof UploadError) return uploadErrorResponse(error);
    console.error(`[${errorId}] Upload failed`);
    return NextResponse.json(
      { error: 'Upload failed. Please try again later.', errorId },
      { status: 500, headers: secureHeaders }
    );
  }
}
