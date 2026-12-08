import { useQuery } from '@tanstack/react-query';
import { fetchEventSchedule } from '@/lib/schedule-api';

export function useSchedule(eventId: string, _token?: string | null, enabled = true) {
  return useQuery({
    queryKey: ['schedule', eventId],
    queryFn: () => fetchEventSchedule(eventId),
    enabled: !!eventId && enabled,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });
}

export { normalizeSchedule } from '@/lib/schedule-normalize';
export { fetchEventSchedule as fetchSchedule } from '@/lib/schedule-api';
