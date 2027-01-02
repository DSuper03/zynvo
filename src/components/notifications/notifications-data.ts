export type NotificationType = 'update' | 'upcoming' | 'activity';

export interface Notification {
  id: string;
  title: string;
  subtitle: string;
  date: string; // ISO string
  image: string;
  type: NotificationType;
  url?: string;
  read?: boolean;
}

export const sampleNotifications: Notification[] = [
  {
    "id": "gdg-ai",
    "title": "Introduction to AI & ML",
    "subtitle": "GDG on Campus GCECT · Online",
    "date": "2027-01-03T19:30:00+05:30",
    "url": "https://gdg.community.dev/events/details/google-gdg-on-campus-government-college-of-engineering-and-ceramic-technology-kolkata-india-presents-introduction-to-ai-amp-ml/",
    "image": "https://api.dicebear.com/7.x/shapes/svg?seed=gdg-ai",
    "type": "upcoming"
  },
  {
    "id": "nex-verse",
    "title": "NEX VERSE",
    "subtitle": "IEM Salt Lake · Kolkata",
    "date": "2027-01-09T08:30:00+05:30",
    "url": "https://www.mlh.com/events/nex-verse",
    "image": "https://api.dicebear.com/7.x/shapes/svg?seed=nex-verse",
    "type": "upcoming"
  },
  {
    "id": "spring-fest",
    "title": "Spring Fest",
    "subtitle": "IIT Kharagpur · 21–24 January",
    "date": "2027-01-21T23:59:59+05:30",
    "url": "https://springfest.in/faq",
    "image": "https://api.dicebear.com/7.x/shapes/svg?seed=spring-fest",
    "type": "upcoming"
  },
  {
    "id": "book-fair",
    "title": "International Kolkata Book Fair",
    "subtitle": "Boi Mela Prangan · 22 January–3 February",
    "date": "2027-01-22T23:59:59+05:30",
    "url": "https://www.kolkatabookfair.net/",
    "image": "https://api.dicebear.com/7.x/shapes/svg?seed=book-fair",
    "type": "upcoming"
  },
  {
    "id": "iim-conclave",
    "title": "National Conclave on Entrepreneurship",
    "subtitle": "IIM Calcutta · 23–24 January",
    "date": "2027-01-23T23:59:59+05:30",
    "url": "https://www.iimcal.ac.in/events/3rd-national-conclave",
    "image": "https://api.dicebear.com/7.x/shapes/svg?seed=iim-conclave",
    "type": "upcoming"
  },
  {
    "id": "literary-meet",
    "title": "Kolkata Literary Meet",
    "subtitle": "Alipore Museum · 23–27 January",
    "date": "2027-01-23T11:15:00+05:30",
    "url": "https://kolkatalitmeet.in/2027/",
    "image": "https://api.dicebear.com/7.x/shapes/svg?seed=literary-meet",
    "type": "upcoming"
  }
];

/**
 * Get relative time string from a date
 */
export function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));
  const diffMins = Math.round(diffMs / (1000 * 60));

  // For future dates
  if (diffMs > 0) {
    if (diffDays > 30) {
      return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
    }
    if (diffDays > 1) return `in ${diffDays} days`;
    if (diffDays === 1) return 'tomorrow';
    if (diffHours > 1) return `in ${diffHours} hours`;
    if (diffHours === 1) return 'in 1 hour';
    if (diffMins > 1) return `in ${diffMins} mins`;
    return 'just now';
  }

  // For past dates
  if (diffMins > -60) return `${Math.abs(diffMins)} mins ago`;
  if (diffHours > -24) return `${Math.abs(diffHours)} hours ago`;
  if (diffDays === -1) return 'yesterday';
  if (diffDays > -7) return `${Math.abs(diffDays)} days ago`;
  if (diffDays > -30) return `${Math.ceil(Math.abs(diffDays) / 7)} weeks ago`;
  return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
}
