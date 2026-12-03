'use client';
import CampusPageHeader from '@/components/CampusPageHeader';
import DiscoverCampusPreviews from '@/components/DiscoverCampusPreviews';
import axios from 'axios';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  CalendarDays,
  Flame,
  MapPin,
  MessageCircle,
  Download,
  PenSquare,
  Sparkles,
  X,
} from 'lucide-react';

import CreatePostButton from './components/CreatePostButton';
import { PostData } from '@/types/global-Interface';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { setPostCache } from '@/lib/postCache';
import ProfileHeaderCompact from '@/components/ProfileHeaderCompact';
import { NotificationDropdown } from '@/components/notifications';
import {
  EmptyState,
  ErrorState,
  FeedPostSkeleton,
} from '@/components/feedback';
import { FeedPostCard } from '@/components/discover/FeedPostCard';
import { PLAY_STORE_URL, PLAY_STORE_PROMO } from '@/lib/playstore';
import { track } from '@/lib/analytics';

interface ApiResponse {
  msg: string;
  posts: PostData[];
}

type DiscoverEventPin = {
  title: string;
  category: string;
  date: string;
  location: string;
  image: string;
  heightClass: string;
  accent: string;
};

const discoverEventPins: DiscoverEventPin[] = [
  {
    title: 'Campus Music Night',
    category: 'Cultural',
    date: 'Jun 04',
    location: 'Main Auditorium',
    image:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=900&auto=format&fit=crop',
    heightClass: 'h-64',
    accent: 'from-pink-500/80 via-purple-500/40',
  },
  {
    title: 'AI Hack Sprint',
    category: 'Hackathon',
    date: 'Jun 08',
    location: 'Innovation Lab',
    image:
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=900&auto=format&fit=crop',
    heightClass: 'h-80',
    accent: 'from-cyan-500/80 via-blue-500/40',
  },
  {
    title: 'Open Mic Stories',
    category: 'Meetup',
    date: 'Jun 10',
    location: 'Cafe Court',
    image:
      'https://images.unsplash.com/photo-1521334884684-d80222895322?q=80&w=900&auto=format&fit=crop',
    heightClass: 'h-56',
    accent: 'from-amber-500/80 via-orange-500/40',
  },
  {
    title: 'Startup Mixer',
    category: 'Networking',
    date: 'Jun 14',
    location: 'Incubation Cell',
    image:
      'https://images.unsplash.com/photo-1515187029135-18ee286d815b?q=80&w=900&auto=format&fit=crop',
    heightClass: 'h-72',
    accent: 'from-emerald-500/80 via-teal-500/40',
  },
  {
    title: 'Design Jam',
    category: 'Workshop',
    date: 'Jun 16',
    location: 'Design Studio',
    image:
      'https://images.unsplash.com/photo-1556761175-b413da4baf72?q=80&w=900&auto=format&fit=crop',
    heightClass: 'h-60',
    accent: 'from-violet-500/80 via-fuchsia-500/40',
  },
  {
    title: 'Street Photo Walk',
    category: 'Photography',
    date: 'Jun 18',
    location: 'College Gate',
    image:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=900&auto=format&fit=crop',
    heightClass: 'h-80',
    accent: 'from-yellow-500/80 via-lime-500/40',
  },
];

function EventPinCard({
  event,
  onOpenEvents,
  sizes,
}: {
  event: DiscoverEventPin;
  onOpenEvents: () => void;
  sizes: string;
}) {
  return (
    <button
      type="button"
      onClick={onOpenEvents}
      className="group relative mb-3 w-full break-inside-avoid overflow-hidden rounded-2xl border border-white/10 bg-gray-900/60 text-left shadow-lg shadow-black/25 transition-all duration-300 hover:-translate-y-1 hover:border-yellow-400/40 hover:shadow-yellow-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400/70"
    >
      <div className={`relative ${event.heightClass} overflow-hidden`}>
        <Image
          src={event.image}
          alt={event.title}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div
          className={`absolute inset-0 bg-gradient-to-t ${event.accent} to-transparent opacity-85`}
        />
        <div className="absolute inset-x-0 bottom-0 p-3">
          <div className="mb-2 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-md">
            <Sparkles className="h-3 w-3 text-yellow-300" />
            {event.category}
          </div>
          <h3 className="text-sm font-semibold leading-tight text-white drop-shadow">
            {event.title}
          </h3>
          <div className="mt-2 space-y-1 text-[11px] text-white/85">
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3 w-3 text-yellow-300" />
              {event.date}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3 text-yellow-300" />
              {event.location}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

export default function Feed() {
  const [posts, setPost] = useState<PostData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Infinite scroll state
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [expandedPosts, setExpandedPosts] = useState<Set<string>>(new Set());
  const [feedRetryNonce, setFeedRetryNonce] = useState(0);

  // Image modal state
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{
    src: string;
    alt: string;
  } | null>(null);

  const router = useRouter();
  const downloadDialogRef = useRef<HTMLDialogElement>(null);
  const openDownloadDialog = () => downloadDialogRef.current?.showModal();

  // Shared event pins power the desktop masonry sidebar and mobile scroller.
  const sliderEvents = discoverEventPins;
  const [slideIdx, setSlideIdx] = useState(0);
  const sliderRef = useRef<HTMLDivElement>(null);

  //function to format date
  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  //function to get time ago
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

  // Function to handle image modal - memoized
  const handleImageClick = useCallback((src: string, alt: string) => {
    setSelectedImage({ src, alt });
    setIsImageModalOpen(true);
  }, []);

  const closeImageModal = useCallback(() => {
    setIsImageModalOpen(false);
    setSelectedImage(null);
  }, []);

  // Handle escape key to close modal — PERFORMANCE: cleanup always runs; closeImageModal in deps for stable handler
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isImageModalOpen) {
        closeImageModal();
      }
    };

    if (isImageModalOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isImageModalOpen, closeImageModal]);

  // Function to handle post sharing - memoized
  const handleSharePost = useCallback(
    async (postId: string, postTitle: string) => {
      try {
        const postUrl = `${window.location.origin}/post/${postId}`;

        track('post_shared', {
          post_id: postId,
          method:
            typeof navigator.share === 'function' ? 'native' : 'clipboard',
          source: 'discover_feed',
        });
        // Check if Web Share API is supported (mobile devices)
        if (navigator.share) {
          await navigator.share({
            title: postTitle,
            text: `Check out this post: ${postTitle}`,
            url: postUrl,
          });
          toast('Post shared successfully!');
        } else {
          // Fallback to clipboard copy
          await navigator.clipboard.writeText(postUrl);
          toast('Post link copied to clipboard!');
        }
      } catch (error) {
        // Error already surfaced via toast fallbacks
        // Fallback method for older browsers
        try {
          const postUrl = `${window.location.origin}/post/${postId}`;
          const textArea = document.createElement('textarea');
          textArea.value = postUrl;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
          toast('Post link copied to clipboard!');
        } catch (fallbackError) {
          toast('Unable to copy link. Please try again.');
        }
      }
    },
    []
  );

  const sliderEventsLength = sliderEvents.length;

  const openEventsPage = useCallback(() => {
    router.push('/events');
  }, [router]);

  useEffect(() => {
    const interval = setInterval(() => {
      setSlideIdx((idx) => (idx + 1) % sliderEventsLength);
    }, 3500);
    return () => clearInterval(interval);
  }, [sliderEventsLength]);

  useEffect(() => {
    const postData = async () => {
      try {
        setIsLoading(page === 1);
        setIsFetchingMore(page > 1);
        setError(null);

        const response = await axios.get<ApiResponse>(
          `/api/v1/post/all?page=${page}`
        );

        const newPosts = response.data?.posts || [];
        if (page === 1) {
          setPost(newPosts);
        } else {
          setPost((prev) => [...prev, ...newPosts]);
        }
        // If less than 10 posts returned, no more data
        setHasMore(newPosts.length === 10);
      } catch (error) {
        setError('Failed to fetch posts');
        if (page === 1) setPost([]);
      } finally {
        setIsLoading(false);
        setIsFetchingMore(false);
      }
    };

    postData();
  }, [page, feedRetryNonce]);

  // Infinite scroll handler with debouncing
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (
            window.innerHeight + window.scrollY >=
              document.body.offsetHeight - 200 &&
            hasMore &&
            !isLoading &&
            !isFetchingMore
          ) {
            setPage((prev) => prev + 1);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, isLoading, isFetchingMore]);

  return (
    <div className="min-h-screen w-full bg-transparent overflow-y-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <CampusPageHeader eyebrow="Around campus" title="The campus edit." description="People, ideas, and moments worth being part of." />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          {/* Column 1-2: Main Content */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Responsive buttons/actions row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {/* Mobile View - Profile Header and Create Post */}
              <div className="flex sm:hidden items-center justify-between gap-3 w-full">
                {/* Profile Header Compact - Left side */}
                <div className="flex-1 min-w-0">
                  <ProfileHeaderCompact />
                </div>

                {/* Right side actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Notification Dropdown */}
                  <NotificationDropdown />

                  <Button
                    type="button"
                    onClick={openDownloadDialog}
                    aria-haspopup="dialog"
                    aria-label="Create Post"
                    className="h-12 w-12 rounded-full bg-yellow-400 text-black hover:bg-yellow-300"
                  >
                    <PenSquare aria-hidden className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {/* Desktop View - Create Post and Notifications */}
              <div className="hidden sm:flex items-center gap-3">
                <NotificationDropdown />
                <CreatePostButton
                  onClick={openDownloadDialog}
                  className="w-full sm:w-auto"
                />
              </div>
            </div>

            <DiscoverCampusPreviews />

            {/* Desktop top Play Store promo (prominent) */}
            <a
              data-app-download="discover_top"
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Get Zynvo on Google Play"
              className="hidden lg:block overflow-hidden rounded-2xl border border-yellow-500/25 shadow-lg shadow-black/30 transition-colors hover:border-zinc-500"
            >
              <Image
                src={PLAY_STORE_PROMO.wide}
                alt="Zynvo is available on Google Play — download the app"
                width={1440}
                height={520}
                className="h-auto w-full"
                sizes="(max-width: 1280px) 60vw, 800px"
              />
            </a>

            {/* Mobile event pins */}
            <div className="lg:hidden mt-2">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-yellow-400/80">
                    Happening soon
                  </p>
                  <h2 className="text-lg font-semibold text-white">
                    Event inspiration
                  </h2>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={openEventsPage}
                  className="h-9 text-yellow-300 hover:bg-yellow-500/10 hover:text-yellow-200"
                >
                  View all
                </Button>
              </div>
              <div
                className="relative w-full overflow-hidden rounded-2xl"
                ref={sliderRef}
              >
                <div
                  className="flex transition-transform duration-700"
                  style={{ transform: `translateX(-${slideIdx * 100}%)` }}
                >
                  {sliderEvents.map((ev, i) => (
                    <div key={i} className="min-w-full px-2">
                      <EventPinCard
                        event={ev}
                        onOpenEvents={openEventsPage}
                        sizes="(max-width: 1024px) 100vw, 360px"
                      />
                    </div>
                  ))}
                </div>
                {/* Dots indicator */}
                <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-2">
                  {sliderEvents.map((_, i) => (
                    <span
                      key={i}
                      className={`inline-block w-2 h-2 rounded-full ${slideIdx === i ? 'bg-yellow-400' : 'bg-gray-600'}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile Play Store promo - top of feed for visibility */}
            <a
              data-app-download="discover_feed"
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Get Zynvo on Google Play"
              className="lg:hidden block overflow-hidden rounded-2xl border border-yellow-500/25 shadow-lg shadow-black/30 transition-colors hover:border-zinc-500"
            >
              <Image
                src={PLAY_STORE_PROMO.wideAlt}
                alt="Zynvo is available on Google Play — download the app"
                width={1440}
                height={520}
                className="h-auto w-full"
                sizes="100vw"
              />
            </a>

            {/* Posts Display */}
            <div className="space-y-4 sm:space-y-6">
              {isLoading ? (
                <FeedPostSkeleton count={3} />
              ) : error ? (
                <ErrorState
                  title="Could not load the feed"
                  message={error}
                  onRetry={() => {
                    setError(null);
                    setPage(1);
                    setFeedRetryNonce((n) => n + 1);
                  }}
                  retryLabel="Try again"
                />
              ) : posts && posts.length > 0 ? (
                posts.map((post) => (
                  <FeedPostCard
                    key={post.id}
                    post={post}
                    timeLabel={getTimeAgo(post.createdAt)}
                    isDescriptionExpanded={expandedPosts.has(post.id)}
                    onToggleDescription={(e) => {
                      e.stopPropagation();
                      setExpandedPosts((prev) => {
                        const next = new Set(prev);
                        if (next.has(post.id)) next.delete(post.id);
                        else next.add(post.id);
                        return next;
                      });
                    }}
                    onOpenPost={() => {
                      setPostCache(post.id, post);
                      router.push(`/post/${post.id}`);
                    }}
                    onImageClick={handleImageClick}
                    onShare={(e) => {
                      e.stopPropagation();
                      handleSharePost(post.id, post.title);
                    }}
                  />
                ))
              ) : (
                <div className="rounded-xl border border-yellow-500/15 bg-gray-900/40 p-2 sm:p-4">
                  <EmptyState
                    icon={MessageCircle}
                    title="No posts yet"
                    description="Be the first to share something with your campus — updates, events, or questions."
                  >
                    <Button
                      type="button"
                      onClick={openDownloadDialog}
                      aria-haspopup="dialog"
                      className="min-h-11 bg-yellow-500 hover:bg-yellow-400 text-black px-6 font-medium"
                    >
                      Create Post
                    </Button>
                  </EmptyState>
                </div>
              )}

              {/* Loading more indicator */}
              {isFetchingMore && (
                <div className="flex justify-center items-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-500"></div>
                  <span className="ml-2 text-yellow-400 text-sm">
                    Loading more posts...
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Column 3: Event masonry sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto pr-1 scrollbar-thin">
              <div className="mb-4 rounded-2xl border border-zinc-800 bg-[#111113] p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-yellow-400/80">
                      <Flame className="h-3.5 w-3.5" />
                      Discover events
                    </p>
                    <h2 className="mt-2 text-xl font-semibold leading-tight text-white">
                      Your week, looking good.
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-gray-400">
                      Discover events, new ideas, and meetups
                      without leaving the feed.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={openEventsPage}
                    className="shrink-0 bg-yellow-500 px-3 text-black hover:bg-yellow-400"
                  >
                    View all
                  </Button>
                </div>
              </div>

              <div className="columns-2 gap-3">
                {discoverEventPins.map((event) => (
                  <EventPinCard
                    key={event.title}
                    event={event}
                    onOpenEvents={openEventsPage}
                    sizes="(max-width: 1280px) 15vw, 180px"
                  />
                ))}
              </div>

              {/* Desktop Play Store promo */}
              <div className="sticky bottom-0 z-10 mt-4 pt-2 bg-gradient-to-t from-black/90 via-black/60 to-transparent pb-2">
                <a
                  data-app-download="discover_bottom"
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Get Zynvo on Google Play"
                  className="block overflow-hidden rounded-2xl border-2 border-yellow-400/40 bg-black/90 shadow-[0_16px_40px_rgba(0,0,0,0.5)] backdrop-blur-md transition hover:-translate-y-1 hover:border-yellow-400/60"
                >
                  <Image
                    src={PLAY_STORE_PROMO.portrait}
                    alt="Zynvo is available on Google Play — download the app"
                    width={800}
                    height={1000}
                    className="h-auto w-full"
                    sizes="(max-width: 1280px) 15vw, 240px"
                  />
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <dialog
        ref={downloadDialogRef}
        aria-labelledby="download-to-post-title"
        aria-describedby="download-to-post-description"
        onClick={(event) => {
          if (event.target !== event.currentTarget) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          ) {
            event.currentTarget.close();
          }
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-yellow-400/20 bg-gray-950 p-6 text-white shadow-2xl backdrop:bg-black/80"
      >
        <div className="mb-5 flex items-center justify-between">
          <Download aria-hidden className="h-7 w-7 text-yellow-400" />
          <button
            type="button"
            autoFocus
            aria-label="Close"
            onClick={() => downloadDialogRef.current?.close()}
            className="rounded-full p-2 text-gray-400 hover:bg-white/10 hover:text-white"
          >
            <X aria-hidden className="h-5 w-5" />
          </button>
        </div>
        <h2 id="download-to-post-title" className="text-2xl font-bold">
          Create posts on the Zynvo app
        </h2>
        <p
          id="download-to-post-description"
          className="mt-3 text-sm leading-6 text-gray-300"
        >
          Download Zynvo for Android to share posts with your campus. Posting is
          available in the app.
        </p>
        <a
          href={PLAY_STORE_URL}
          data-app-download="discover_create_post_modal"
          className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 font-semibold text-black hover:bg-yellow-300"
        >
          <Download aria-hidden className="h-5 w-5" />
          Download Android
        </a>
        <button
          type="button"
          onClick={() => downloadDialogRef.current?.close()}
          className="mt-3 w-full rounded-xl border border-white/10 px-5 py-3 text-sm text-gray-300 hover:bg-white/5"
        >
          Maybe later
        </button>
      </dialog>

      {/* Image Modal - click backdrop to close */}
      {isImageModalOpen && selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={closeImageModal}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
        >
          <div
            className="relative max-w-7xl max-h-full w-full h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              onClick={closeImageModal}
              className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 text-white border border-gray-600 hover:border-gray-500 rounded-full p-2 transition-all duration-200"
              aria-label="Close preview"
            >
              <X className="w-6 h-6" />
            </Button>
            <div className="relative w-full h-full flex items-center justify-center">
              <Image
                src={selectedImage.src}
                alt={selectedImage.alt}
                width={1200}
                height={800}
                className="max-w-full max-h-full object-contain rounded-lg"
                priority
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
