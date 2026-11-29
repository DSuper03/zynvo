import React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CreateEventButtonProps {
  onClick?: () => void;
  className?: string;
}

export default function CreateEventButton({
  onClick,
  className = '',
}: CreateEventButtonProps) {
  return (
    <Button
      type="button"
      onClick={onClick}
      className={`inline-flex h-11 items-center gap-2 rounded-xl bg-yellow-400 px-4 text-sm font-semibold text-black transition-colors duration-150 hover:bg-yellow-300 ${className}`}
    >
      <Plus className="h-4 w-4" />
      Create event
    </Button>
  );
}
