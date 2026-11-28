import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  size?: number;
  src?: string;
  className?: string;
  priority?: boolean;
}

export function BrandLogo({
  size = 44,
  src = "/images/ignite-logo.jpg",
  className,
  priority = false,
}: BrandLogoProps) {
  return (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden rounded-full border border-[#FF6B2C]/35 bg-[#080B12]",
        className
      )}
      style={{ width: size, height: size }}
    >
      <Image
        src={src || "/images/ignite-logo.jpg"}
        alt="IGNITE Technical & Innovation Club Official Logo"
        fill
        sizes={`${size}px`}
        priority={priority}
        className="object-cover"
      />
    </div>
  );
}
