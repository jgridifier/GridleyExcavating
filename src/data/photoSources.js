import photos from './photos.json'

// src and srcSet for a photo from photos/, by filename.
export function photoSources(file) {
  const { name, widths } = photos[file]
  const url = w => `${import.meta.env.BASE_URL}photos/${name}-${w}.webp`
  return {
    src: url(widths[Math.min(1, widths.length - 1)]),
    srcSet: widths.map(w => `${url(w)} ${w}w`).join(', '),
  }
}

export const photoWidth = file => photos[file].width
