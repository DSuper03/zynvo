import { clerkMiddleware } from '@clerk/nextjs/server';

export default clerkMiddleware();

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params.
    // Also skip app invite links and their association files, so they are
    // never redirected through Clerk's sign-in handshake.
    '/((?!_next|app(?:/[^/]*/?)?$|\\.well-known/(?:assetlinks\\.json|apple-app-site-association)$|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};