import { PenSquare } from 'lucide-react';

export default function CreatePostButton({
  onClick,
  className = '',
}: {
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className={`app-btn-primary ${className}`}
    >
      <PenSquare aria-hidden className="h-4 w-4" />
      Create post
    </button>
  );
}
