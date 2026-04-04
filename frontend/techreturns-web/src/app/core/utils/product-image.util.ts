// src/app/core/utils/product-image.util.ts
import { Product } from '../models/product.model';
import { environment } from '../../../environments/environment';

const FALLBACK = 'https://dummyimage.com/600x400';

export function getProductMainImage(p?: Product | null): string {
  if (!p || !p.images || p.images.length === 0) {
    return FALLBACK;
  }

  const main =
    p.images.find(i => i.isMain) ??
    p.images[0];

  if (!main?.url) {
    return FALLBACK;
  }

  // si ya viene absoluta → usarla
  if (main.url.startsWith('http')) {
    return main.url;
  }

  // si viene relativa (/uploads/...)
  return `${environment.apiUrl}${main.url}`;
}
