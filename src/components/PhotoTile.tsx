import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface PhotoTileProps extends Omit<React.ComponentProps<typeof Link>, "title"> {
  image: string;
  title: string;
  subtitle: React.ReactNode;
  footer?: string;
  tint?: string;
  imagePosition?: string;
}

export default function PhotoTile({
  image,
  title,
  subtitle,
  footer,
  tint = "#17324D",
  imagePosition,
  className,
  ...linkProps
}: PhotoTileProps) {
  return (
    <Link
      {...linkProps}
      className={cn("group relative block aspect-square overflow-hidden", className)}
    >
      <Image
        src={image}
        alt=""
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
        style={{ objectPosition: imagePosition }}
      />
      <div
        className="absolute inset-0 mix-blend-multiply"
        style={{ backgroundColor: tint, opacity: 0.5 }}
      />
      <div className="absolute inset-0 bg-black/45 transition-colors duration-300 group-hover:bg-black/55" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent" />

      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center text-white">
        <h3 className="text-2xl font-bold uppercase leading-tight tracking-[0.12em]">{title}</h3>
        <p className="mt-3 text-sm leading-snug text-white/90">{subtitle}</p>
      </div>

      {footer && (
        <p className="absolute inset-x-0 bottom-0 p-5 text-center text-xs font-semibold uppercase tracking-[0.15em] text-white/85">
          {footer}
        </p>
      )}
    </Link>
  );
}
