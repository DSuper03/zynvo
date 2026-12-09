"use client";

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import {
  Share2,
  ArrowLeft,
  Calendar,
  User,
  Building,
  Users,
  Clock,
  FileQuestion,
} from 'lucide-react';
import { PostData } from '@/types/global-Interface';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import TextWithLinks from '@/components/TextWithLinks';
import Link from 'next/link';
import { EmptyState, PostDetailSkeleton } from '@/components/feedback';
import { FadeIn } from '@/components/motion';
import { getPostCache } from '@/lib/postCache';
import { track } from '@/lib/analytics';

interface PostResponse {
  msg?: string;
  post?: PostData;
  response?: PostData;
}

export default function PostPage() {
  const params = useParams();
  const router = useRouter();
  const postId = params.id as string;

  // Post is loaded from the client-side cache only (no backend fetch)
  const [post, setPost] = useState<PostData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Format date function
  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Get time ago
  const getTimeAgo = (date: Date | string) => {
    const now = new Date();
    const postDate = new Date(date);
    const diffInMs = now.getTime() - postDate.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return formatDate(date);
  };

  // Handle post sharing
  const handleSharePost = async () => {
    if (!post) return;

    try {
      const postUrl = `${window.location.origin}/post/${post.id}`;

      track('post_shared', {
        post_id: post.id,
        method: typeof navigator.share === 'function' ? 'native' : 'clipboard',
        source: 'post_page',
      });
      // Check if Web Share API is supported (mobile devices)
      if (navigator.share) {
        await navigator.share({
          title: post.title,
          text: `Check out this post: ${post.title}`,
          url: postUrl,
        });
        toast.success('Post shared successfully!');
      } else {
        // Fallback to clipboard copy
        await navigator.clipboard.writeText(postUrl);
        toast.success('Post link copied to clipboard!');
      }
    } catch (error) {
      console.error('Error sharing post:', error);
      // Fallback method for older browsers
      try {
        const postUrl = `${window.location.origin}/post/${post.id}`;
        const textArea = document.createElement('textarea');
        textArea.value = postUrl;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        toast.success('Post link copied to clipboard!');
      } catch (fallbackError) {
        toast.error('Unable to copy link. Please try again.');
      }
    }
  };

  // Load from cache on mount
  useEffect(() => {
    if (!postId) return;
    const load = async () => {
      setIsLoading(true);
      setError(null);

      const cached = getPostCache(postId);
      if (cached) {
        setPost(cached);
        setIsLoading(false);
        return;
      }

      // Cache miss: fetch from backend so direct/shared links work
      try {
        const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        const endpoints = [
          `/api/v1/post/${postId}`,
          `/api/v1/post/get/${postId}`,
          `/api/v1/post/details/${postId}`,
        ];

        let resp = null as any;
        let lastErr: any = null;
        for (const ep of endpoints) {
          try {
            resp = await axios.get(ep, {
              headers: token ? { authorization: `Bearer ${token}` } : {},
            });
            if (resp?.status === 200 && (resp.data?.post || resp.data?.response || resp.data)) break;
          } catch (err: any) {
            lastErr = err;
            continue;
          }
        }

        if (!resp || !resp.data) {
          throw lastErr || new Error('Post not found');
        }

        const postData = resp.data.post || resp.data.response || resp.data;
        if (!postData || !postData.id) throw new Error('Post not found');

        setPost(postData as PostData);
      } catch (err: any) {
        console.error('Error fetching post:', err);
        if (err?.response?.status === 404) setError('Post not found');
        else setError('Failed to load post. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, [postId]);

  const backButton = (
    <button
      type="button"
      onClick={() => router.back()}
      className="app-btn-ghost -ml-3 mb-4 h-9 px-3"
    >
      <ArrowLeft className="h-4 w-4" />
      Back
    </button>
  );

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl">
        {backButton}
        <PostDetailSkeleton />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="mx-auto max-w-3xl">
        {backButton}
        <div className="app-card">
          <EmptyState
            icon={FileQuestion}
            title={error || 'Post not found'}
            description="The post you are looking for does not exist or has been removed."
          >
            <Link href="/discover" className="app-btn-primary">
              Browse posts
            </Link>
          </EmptyState>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {backButton}

      <FadeIn as="article" className="app-card overflow-hidden">
        {/* Author */}
        <header className="border-b border-app-border p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="relative h-11 w-11 flex-shrink-0">
              {post.author?.profileAvatar ? (
                <Image
                  src={post.author.profileAvatar}
                  alt={post.author.name || 'User'}
                  width={44}
                  height={44}
                  className="rounded-full border border-app-border object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-app-border bg-app-raised">
                  <User className="h-5 w-5 text-zinc-400" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-semibold text-zinc-100">
                  {post.author?.name || 'Anonymous User'}
                </p>
                {!post.published && (
                  <span className="rounded-md bg-app-raised px-1.5 py-0.5 text-xs text-zinc-400">
                    Draft
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 text-xs text-zinc-500">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(post.createdAt)}
                </span>
                {post.createdAt !== post.updatedAt && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Edited {getTimeAgo(post.updatedAt)}
                  </span>
                )}
              </div>
            </div>
          </div>

          <h1 className="mt-5 text-2xl font-semibold leading-tight tracking-tight text-zinc-50 sm:text-3xl">
            {post.title}
          </h1>

          {(post.collegeName || post.clubName) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {post.collegeName && (
                <span className="app-chip cursor-default hover:border-app-border hover:text-zinc-300">
                  <Building className="h-3 w-3 text-zinc-500" />
                  {post.collegeName}
                </span>
              )}
              {post.clubName && (
                <span className="app-chip cursor-default hover:border-app-border hover:text-zinc-300">
                  <Users className="h-3 w-3 text-zinc-500" />
                  {post.clubName}
                </span>
              )}
            </div>
          )}
        </header>

        <div className="p-5 sm:p-6">
          <div className="mb-6 whitespace-pre-line text-base leading-relaxed text-zinc-300">
            <TextWithLinks text={post.description} />
          </div>

          {post.image && (
            <div className="relative mb-6 aspect-video w-full overflow-hidden rounded-lg border border-app-border bg-app-raised">
              <Image
                src={post.image}
                alt={post.title}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-cover"
              />
            </div>
          )}

          <footer className="flex items-center justify-between gap-3 border-t border-app-border pt-5">
            <span className="text-sm text-zinc-500">
              Posted {getTimeAgo(post.createdAt)}
            </span>
            <Button
              onClick={handleSharePost}
              className="h-10 rounded-lg bg-yellow-400 px-4 font-semibold text-black hover:bg-yellow-300"
            >
              <Share2 className="h-4 w-4" />
              Share
            </Button>
          </footer>
        </div>
      </FadeIn>

      <div className="mt-6 flex justify-center">
        <Link href="/discover" className="app-btn-secondary">
          Discover more posts
        </Link>
      </div>
    </div>
  );
}
