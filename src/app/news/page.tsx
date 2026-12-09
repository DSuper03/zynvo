import CampusPageHeader from '@/components/CampusPageHeader';

export default function NewsPage() {
  return (
    <div className="text-white">
      <div>
        <CampusPageHeader
          eyebrow="The campus bulletin"
          title="Stories beyond the classroom."
          description="Campus news is currently unavailable. Check back later for updates."
        />
      </div>
    </div>
  );
}
