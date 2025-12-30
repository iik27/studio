'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';

interface ProductImageProps {
  name: string;
  src: string | undefined | null;
  alt: string;
  className?: string;
  imageClassName?: string;
}

const getInitials = (name: string) => {
  if (!name) return '??';
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
};

export default function ProductImage({
  name,
  src,
  alt,
  className,
  imageClassName,
}: ProductImageProps) {
  return (
    <div
      className={cn(
        'aspect-square relative flex items-center justify-center overflow-hidden',
        className
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 20vw, 15vw"
          data-ai-hint="product image"
          className={cn('object-cover', imageClassName)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-muted">
          <span className="text-xl font-bold text-muted-foreground">
            {getInitials(name)}
          </span>
        </div>
      )}
    </div>
  );
}
