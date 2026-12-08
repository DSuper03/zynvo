import CampusPageHeader from '@/components/CampusPageHeader';

export default function NewsPage() {
  return (
    <main className="min-h-screen bg-black pb-20 text-white">
      <div className="mx-auto max-w-6xl px-4 pt-8">
        <CampusPageHeader
          eyebrow="The campus bulletin"
          title="Stories beyond the classroom."
          description="Campus news is currently unavailable. Check back later for updates."
        />
      </div>
    </main>
  );
}
