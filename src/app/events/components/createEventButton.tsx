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
      className={`h-10 rounded-lg bg-yellow-400 px-4 font-semibold text-black hover:bg-yellow-300 ${className}`}
    >
      <Plus className="h-4 w-4" />
      Create event
    </Button>
  );
}
