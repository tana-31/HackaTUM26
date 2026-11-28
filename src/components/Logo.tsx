export function Logo({ size = 36 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/icon.svg" alt="" width={size} height={size} className="rounded-xl" />;
}
