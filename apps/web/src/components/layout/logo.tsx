import Link from 'next/link';

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="font-sans text-lg font-black tracking-tight text-primary">
      READUP
    </Link>
  );
}
