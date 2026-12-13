import { inviteRedirect } from '@/lib/appInvite';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  return inviteRedirect(token, request.headers.get('user-agent'));
}
