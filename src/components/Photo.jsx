import photos from '../data/photos.json'
import { photoSources } from '../data/photoSources'

const cover = { width: '100%', height: '100%', objectFit: 'cover', display: 'block' }

// A photo from photos/, by filename. The browser picks the smallest copy that
// fills `sizes` (how wide the photo is drawn on the page).
export default function Photo({ file, sizes = '100vw', position = 'center', style, ...props }) {
  const { width, height } = photos[file]
  return (
    <img
      loading="lazy"
      {...photoSources(file)}
      sizes={sizes}
      width={width}
      height={height}
      alt=""
      style={{ ...cover, objectPosition: position, ...style }}
      {...props}
    />
  )
}

// Same, filling its positioned parent, for photos that sit behind text.
export function PhotoBackground({ style, ...props }) {
  return <Photo {...props} style={{ position: 'absolute', inset: 0, ...style }} />
}
