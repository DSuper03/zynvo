import { imageSize } from 'image-size';
import { getBackendBaseUrl } from './backend-origin';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const imageTypes = new Map([
  ['jpg', 'image/jpeg'],
  ['png', 'image/png'],
  ['webp', 'image/webp'],
  ['gif', 'image/gif'],
]);
const folders = new Set([
  '/posts',
  '/clubs',
  '/events',
  '/payment-qr',
  '/payment-proof',
]);

export class UploadError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
  }
}

export function uploadErrorResponse(error: UploadError) {
  const headers = new Headers({ 'Cache-Control': 'private, no-store' });
  if (error.status === 429) headers.set('Retry-After', '60');
  return Response.json(
    { error: error.message },
    { status: error.status, headers }
  );
}

export async function authorizeUpload(request: Request) {
  const authorization = request.headers.get('authorization');
  if (!authorization || !/^Bearer \S+$/i.test(authorization)) {
    throw new UploadError(401, 'Sign in to upload images.');
  }
  const response = await fetch(
    `${getBackendBaseUrl()}/api/v1/user/upload-access`,
    {
      method: 'POST',
      headers: { authorization },
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    }
  ).catch(() => null);
  if (response?.status === 204) return;
  if (response?.status === 401 || response?.status === 403) {
    throw new UploadError(response.status, 'Sign in to upload images.');
  }
  if (response?.status === 429)
    throw new UploadError(429, 'Please wait before uploading again.');
  throw new UploadError(503, 'Image uploads are temporarily unavailable.');
}

// Bound the stream itself, including multipart overhead, before parsing it.
export async function readUploadBody(request: Request, maxBytes: number) {
  const tooLarge = () => new UploadError(413, 'Upload is too large.');
  if (Number(request.headers.get('content-length')) > maxBytes)
    throw tooLarge();
  const reader = request.body?.getReader();
  if (!reader) throw new UploadError(400, 'Missing upload body.');
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) {
        await reader.cancel().catch(() => {});
        throw tooLarge();
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return new Response(Buffer.concat(chunks, length), {
    headers: { 'Content-Type': request.headers.get('content-type') ?? '' },
  });
}

export async function parseImageUpload(request: Request) {
  const body = await readUploadBody(request, MAX_IMAGE_BYTES + 16 * 1024);
  const form = await body.formData().catch(() => null);
  const file = form?.get('image');
  const folder = form?.get('folder') ?? '/posts';
  if (
    !(file instanceof Blob) ||
    !file.size ||
    form?.getAll('image').length !== 1
  ) {
    throw new UploadError(400, 'Provide one image.');
  }
  if (file.size > MAX_IMAGE_BYTES)
    throw new UploadError(413, 'Image exceeds 2 MB.');
  if (
    typeof folder !== 'string' ||
    (!folders.has(folder) && !/^\/events\/[\w-]{1,128}\/speakers$/.test(folder))
  ) {
    throw new UploadError(400, 'Invalid image folder.');
  }
  const buffer = Buffer.from(await file.arrayBuffer());
  let info;
  try {
    info = imageSize(buffer);
  } catch {
    throw new UploadError(415, 'Invalid image.');
  }
  const { type, width, height } = info;
  if (!type || !imageTypes.has(type) || file.type !== imageTypes.get(type)) {
    throw new UploadError(415, 'Use a JPEG, PNG, WebP or GIF image.');
  }
  if (
    !(
      width > 0 &&
      height > 0 &&
      width <= 8192 &&
      height <= 8192 &&
      width * height <= 32000000
    )
  ) {
    throw new UploadError(413, 'Image dimensions are out of range.');
  }
  return { file: buffer, folder, fileName: `${crypto.randomUUID()}.${type}` };
}
