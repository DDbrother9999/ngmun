import Image from "next/image";

export default function Portrait({ src, alt, sizes }: { src: string; alt: string; sizes: string }) {
  return (
    <div className="relative aspect-[4/5] w-full overflow-hidden border border-gray-200 bg-gray-50">
      {src !== "" && <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />}
    </div>
  );
}
