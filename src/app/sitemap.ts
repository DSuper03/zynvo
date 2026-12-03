import type { MetadataRoute } from 'next';
import { getPublicDirectory } from '@/lib/publicDirectory';
import { directorySitemap } from '@/lib/publicDirectoryData';
import { guides, GUIDE_PUBLISHED } from '@/content/guides';
export const revalidate = 3600;
const SITE = 'https://www.zynvosocial.com';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [
    '',
    '/about',
    '/guides',
    '/for-students',
    '/for-clubs',
    '/for-colleges',
    '/club-management-software',
    '/campus-event-app',
    '/student-engagement-platform',
    '/events',
    '/clubs',
    '/founders',
    '/founders/story',
    '/faq',
    '/contact',
    '/privacy',
    '/terms',
    '/delete-account',
  ];
  const { events, clubs } = await getPublicDirectory();
  return [
    ...paths.map((path) => ({
      url: SITE + (path || '/'),
      changeFrequency: 'weekly' as const,
      priority: path ? 0.6 : 1,
    })),
    ...directorySitemap(events, clubs),
    ...guides.map((guide) => ({
      url: SITE + '/guides/' + guide.slug,
      lastModified: GUIDE_PUBLISHED,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
