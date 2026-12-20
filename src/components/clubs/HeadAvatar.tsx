import Image from 'next/image';

/** Photo, or initials when the person has none. */
export default function HeadAvatar({ name, src, size = 36 }: { name: string | null; src: string | null; size?: number }) {
  if (src) {
    return <Image src={src} alt="" width={size} height={size} unoptimized className="rounded-full object-cover bg-zinc-800 shrink-0" style={{ width: size, height: size }} />;
  }
  const initials = (name ?? '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('') || '?';
  return (
    <span aria-hidden className="rounded-full bg-yellow-400/15 text-yellow-300 font-semibold inline-flex items-center justify-center shrink-0" style={{ width: size, height: size, fontSize: size * 0.38 }}>
      {initials}
    </span>
  );
}
