'use client';
import CampusPageHeader from '@/components/CampusPageHeader';
import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import {
  Search,
  User,
  ArrowLeft,
  Sparkles,
  ChevronDown,
  ChevronUp,
  X,
  UsersRound,
  Smartphone,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import axios from 'axios';
import { discoveryStoreUrl } from '@/lib/playstore';
import { EmptyState, MemberGridSkeleton } from '@/components/feedback';
import { Stagger, StaggerItem } from '@/components/motion';

const UserCard = ({
  user,
  onClick,
  onNavigate,
}: {
  user: any;
  onClick: () => void;
  onNavigate: () => void;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleClick = () => {
    if (!isExpanded) {
      setIsExpanded(true);
      onClick();
    } else {
      onNavigate();
    }
  };

  return (
    <motion.div
      onClick={handleClick}
      role="button"
      tabIndex={0}
      aria-expanded={isExpanded}
      onKeyDown={(event) => {
        if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          handleClick();
        }
      }}
      className="app-card-interactive group relative cursor-pointer overflow-hidden"
    >
      {/* Subtle gradient overlay */}

      {/* Main card content */}
      <div className="relative p-5">
        <div className="flex items-center space-x-4">
          {/* Profile Picture */}
          <div className="relative">
            {user.profileAvatar ? (
              <Image
                src={user.profileAvatar}
                alt={user.name || 'User'}
                width={48}
                height={48}
                className="w-12 h-12 rounded-full object-cover border border-app-border"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-app-raised flex items-center justify-center text-zinc-200 font-semibold text-sm border border-app-border">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            )}

            {/* Online indicator */}
          </div>

          {/* User Info */}
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-zinc-100 group-hover:text-yellow-300 transition-colors truncate">
              {user.name}
            </h3>
            <p className="text-xs text-zinc-400 truncate">
              {user.collegeName || 'Student'}
            </p>
          </div>

          {/* Expand indicator */}
          <div className="text-zinc-500 group-hover:text-zinc-300 transition-colors">
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </div>

        {/* Expanded content */}
        <motion.div
          initial={false}
          animate={{
            height: isExpanded ? 'auto' : 0,
            opacity: isExpanded ? 1 : 0,
          }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="overflow-hidden"
        >
          <div className="pt-4 border-t border-app-border">
            <div className="space-y-2">
              {user.collegeName && (
                <div className="flex items-center space-x-2">
                  <div className="w-1 h-1 bg-yellow-400 rounded-full"></div>
                  <p className="text-zinc-300 text-xs">
                    {user.collegeName}
                  </p>
                </div>
              )}
              {user.clubName && (
                <div className="flex items-center space-x-2">
                  <div className="w-1 h-1 bg-yellow-400 rounded-full"></div>
                  <p className="text-zinc-300 text-xs">
                    {user.clubName}
                  </p>
                </div>
              )}
              {user.course && (
                <div className="flex items-center space-x-2">
                  <div className="w-1 h-1 bg-yellow-400 rounded-full"></div>
                  <p className="text-zinc-300 text-xs">
                    {user.course}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-4 text-center">
              <span className="text-yellow-400 text-xs font-medium bg-yellow-400/10 px-3 py-1 rounded-full">
                View Profile
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Subtle sparkle effect */}
      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <Sparkles className="w-3 h-3 text-yellow-400" />
      </div>
    </motion.div>
  );
};

const discoveryPrompts = [
  {
    label: 'Find a co-founder',
    title: 'Who would you build your first startup with?',
    examples: [
      "Riya sketches app ideas in the margins of her notes.",
      "Kabir wants to build a better campus bus tracker.",
      "Meera is figuring out how to sell her first batch of stickers.",
      "Aditi sold out of handmade bookmarks at the college fest.",
      "Faiz keeps a list of things his hostel floor borrows but never owns.",
      "Nandini wants to turn leftover canteen food into discounted dinner boxes.",
      "Rohan built a prototype and needs someone who likes talking to customers.",
      "Zoya designs tote bags and wants to try a pop-up stall.",
      "Atharv tracks the cost of every cup at his student coffee stand.",
      "Ira is looking for a partner to run a textbook exchange.",
      "Neil gets his best product feedback in the queue for chai.",
      "Lavanya has three paying customers for her custom lab coat patches.",
    ],
  },
  {
    label: 'Find a hackathon teammate',
    title: 'Who would you want on your team at 2 AM?',
    examples: [
      "Ishaan volunteers to do the demo, even at 2 AM.",
      "Sana turns rough sketches into clickable prototypes.",
      "Arjun brings a spare charger to every hackathon.",
      "Pranav can explain an API with a sketch on a paper cup.",
      "Diya draws mascots while the team waits for the build.",
      "Harsh loves finding the one input that breaks the demo.",
      "Noor always asks who the project is actually for.",
      "Kunal has an Arduino kit and a box of oddly specific sensors.",
      "Ananya rehearses the pitch with a stopwatch between lectures.",
      "Soham makes tiny browser games and wants to build one in a weekend.",
      "Pihu writes the README while everyone still remembers how setup works.",
      "Adil is joining his first hackathon and wants a beginner-friendly team.",
    ],
  },
  {
    label: 'Meet anime fans',
    title: 'Who on campus shares your taste in anime?',
    examples: [
      "Anurima likes Death Note and still thinks L had it figured out.",
      "Dev has a One Piece theory for every lunch break.",
      "Tara makes a case for watching Haikyu!! before every college match.",
      "Mishti knows the Spy x Family theme on ukulele.",
      "Vivek brings a sketchbook to lunch to draw manga panels.",
      "Sneha is saving the last episode of Frieren for a rainy evening.",
      "Om learned to make ramen after watching Naruto.",
      "Farah wants a movie night devoted entirely to Studio Ghibli food scenes.",
      "Yash has a strong opinion on every JoJo opening.",
      "Anika traded volleyball tips for a Haikyu!! recommendation.",
      "Rehan is slowly getting his roommate into Mob Psycho 100.",
      "Kavya sews her own cosplay props between lab sessions.",
    ],
  },
];

export default function UserSearchPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [token, setToken] = useState('');
  const remainingProfiles = useRef(new Map<string, string[]>());
  const lastProfiles = useRef(new Map<string, string>());

  function openDiscovery(title: string, examples: string[]) {
    let remaining = remainingProfiles.current.get(title) ?? [];
    if (!remaining.length) {
      remaining = [...examples];
      remainingProfiles.current.set(title, remaining);
    }
    const previous = lastProfiles.current.get(title);
    const choices = remaining.length > 1 ? remaining.filter(line => line !== previous) : remaining;
    const example = choices[Math.floor(Math.random() * choices.length)];
    remaining.splice(remaining.indexOf(example), 1);
    lastProfiles.current.set(title, example);
    setDiscovery({ title, example, examples });
  }

  const [discovery, setDiscovery] = useState<{ title: string; example: string; examples: string[] } | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchPage, setSearchPage] = useState(1);
  const [searchHasMore, setSearchHasMore] = useState(false);
  // PERFORMANCE: Ref to clear debounce timeout on unmount and when query changes (prevents leak + duplicate calls)
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const SEARCH_LIMIT = 20;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const tok = localStorage.getItem('token');
      if (tok) setToken(tok);
    }
  }, []);

  // Fetch all users with pagination
  const fetchAllUsers = async (page = 1) => {
    try {
      setIsLoadingUsers(true);
      const response = await axios.get<{
        msg: string;
        totalPages: number;
        users: {
          id: string;
          collegeName: string;
          profileAvatar: string | null;
          name: string | null;
          clubName: string | null;
          year: string | null;
          course: string | null;
        }[];
      }>(
        `/api/v1/user/getAllUsers?page=${page}`
      );

      if (response.data) {
        const { users, totalPages: total } = response.data;

        setAllUsers(users || []);
        setTotalPages(total || 1);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchAllUsers(1);
  }, []);

  const handlePageChange = (page: number) => {
    if (
      page !== currentPage &&
      page >= 1 &&
      page <= totalPages &&
      !isLoadingUsers
    ) {
      fetchAllUsers(page);
    }
  };

  const handleSearch = async (query: string, page = 1, append = false) => {
    if (!query.trim()) {
      setSearchResults([]);
      setSearchPage(1);
      setSearchHasMore(false);
      return;
    }

    setIsSearching(true);

    try {
      const params = new URLSearchParams({
        name: query.trim(),
        page: String(page),
        limit: String(SEARCH_LIMIT),
      });
      const searchUrl = `/api/v1/user/SearchUser?${params}`;

      const headers: HeadersInit = {};
      if (token) {
        headers.authorization = `Bearer ${token}`;
      }

      const response = await fetch(searchUrl, {
        method: 'GET',
        headers,
      });

      if (response.ok) {
        const data = (await response.json()) as { users?: any[] };
        const users = data.users || [];
        setSearchResults((prev) => (append ? [...prev, ...users] : users));
        setSearchPage(page);
        setSearchHasMore(users.length >= SEARCH_LIMIT);
      } else {
        if (!append) setSearchResults([]);
        setSearchHasMore(false);
      }
    } catch (error) {
      if (!append) setSearchResults([]);
      setSearchHasMore(false);
    } finally {
      setIsSearching(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    setSearchPage(1);
    setSearchHasMore(false);

    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      handleSearch(query, 1, false);
      searchTimeoutRef.current = null;
    }, 500);
  };

  const handleSearchPageChange = (page: number) => {
    if (isSearching || !searchQuery.trim()) return;
    if (page < 1) return;
    handleSearch(searchQuery, page, false);
  };

  // PERFORMANCE: Clear debounce timeout on unmount to avoid setState after unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, []);

  const handleUserClick = (userId: string) => {
    // Just for the expand functionality - no navigation yet
  };

  const handleUserNavigate = (userId: string) => {
    toast(`Navigating to profile`);
    if (typeof window !== 'undefined') {
      window.location.href = `/zyncers/${userId}`;
    }
  };

  const handleBackToDashboard = () => {
    if (typeof window !== 'undefined') {
      window.location.href = '/dashboard';
    }
  };

  const displayUsers = searchQuery.trim() ? searchResults : allUsers;

  return (
    <div className="relative text-white">
      <CampusPageHeader eyebrow="The campus community" title="Good people. Shared interests." description="Meet the people who make campus yours." />

      <div className="relative z-10">
        <div className="mb-8 flex flex-col gap-3">
          {/* Search */}
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleInputChange}
              aria-label="Search people by name"
              placeholder="Search by name…"
              className="app-input pl-10 pr-10"
            />
            {isSearching && (
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-600 border-t-yellow-400" />
              </div>
            )}
          </div>

          <section aria-labelledby="campus-discovery" className="flex flex-wrap items-center gap-2">
            <h2 id="campus-discovery" className="mr-1 text-sm text-zinc-400">Who would you like to meet?</h2>
            {discoveryPrompts.map(({ label, title, examples }) => (
              <button key={label} type="button" aria-haspopup="dialog" onClick={() => openDiscovery(title, examples)}
                className="app-chip h-8 px-3 text-sm">
                {label}
              </button>
            ))}
          </section>
        </div>

        {/* Users Section */}
        <div className="pb-12">
          <div className="mb-4 flex items-baseline justify-between border-b border-app-border pb-3">
            <h2 className="app-section-title">
              {searchQuery.trim() ? 'Search results' : 'Community members'}
            </h2>
            {searchQuery.trim() && !isSearching && (
              <span className="text-sm tabular-nums text-zinc-500">
                {displayUsers.length} result{displayUsers.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* Users Grid */}
          {(isLoadingUsers && !searchQuery.trim() && allUsers.length === 0) ||
          (isSearching && searchResults.length === 0) ? (
            <MemberGridSkeleton count={8} />
          ) : displayUsers.length > 0 ? (
            <>
              <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {displayUsers.map((user: any) => (
                  <StaggerItem key={user.id}>
                    <UserCard
                      user={user}
                      onClick={() => handleUserClick(user.id)}
                      onNavigate={() => handleUserNavigate(user.id)}
                    />
                  </StaggerItem>
                ))}
              </Stagger>

              {/* Browse controls - avoid exposing total user/page counts */}
              {!searchQuery.trim() && totalPages > 1 && (
                <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mt-10">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1 || isLoadingUsers}
                    className="app-btn-secondary"
                  >
                    Previous
                  </button>

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages || isLoadingUsers}
                    className="app-btn-primary"
                  >
                    Show more Zyncers
                  </button>
                </div>
              )}

              {searchQuery.trim() && (searchPage > 1 || searchHasMore) && (
                <div className="flex flex-col sm:flex-row justify-center items-center gap-3 mt-10">
                  <button
                    onClick={() => handleSearchPageChange(searchPage - 1)}
                    disabled={searchPage <= 1 || isSearching}
                    className="app-btn-secondary"
                  >
                    Previous
                  </button>

                  <button
                    onClick={() => handleSearchPageChange(searchPage + 1)}
                    disabled={!searchHasMore || isSearching}
                    className="app-btn-primary"
                  >
                    More results
                  </button>
                </div>
              )}
            </>
          ) : (
            <EmptyState
              icon={User}
              title={searchQuery.trim() ? 'No people found' : 'No people to show yet'}
              description={
                searchQuery.trim()
                  ? 'Try searching with a different name or spelling.'
                  : 'Check back later as more students join.'
              }
            />
          )}
        </div>
      </div>

      {discovery && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setDiscovery(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="mobile-discovery-title" className="app-card relative w-full max-w-md p-6 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <button type="button" aria-label="Close" onClick={() => setDiscovery(null)} className="absolute right-4 top-4 rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white">
              <X className="h-5 w-5" />
            </button>
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-app-border bg-app-raised text-yellow-400">
              <Smartphone className="h-7 w-7" />
            </div>
            <h2 id="mobile-discovery-title" className="text-xl font-semibold text-white">{discovery.title}</h2>
            <div className="mt-4 rounded-lg border border-app-border bg-app-bg p-4">
              <p className="text-xs text-zinc-400">Fictional profile example</p>
              <p aria-live="polite" className="mt-1 text-white">{discovery.example}</p>
              <button type="button" onClick={() => openDiscovery(discovery.title, discovery.examples)} className="mt-3 text-sm font-semibold text-yellow-300 underline underline-offset-4">
                Show another example
              </button>
            </div>
            <p className="mt-3 text-sm leading-6 text-zinc-300">Start with your campus community on Zynvo for Android. Add your interests to your profile so other students can see what you enjoy.</p>
            <a data-app-download="zyncers" href={discoveryStoreUrl('zyncers')} target="_blank" rel="noopener noreferrer" className="app-btn-primary mt-6 h-11 w-full">Get it on Google Play</a>
            <button type="button" onClick={() => setDiscovery(null)} className="app-btn-ghost mt-2 h-11 w-full">Maybe later</button>
          </section>
        </div>
      )}

    </div>
  );
}
