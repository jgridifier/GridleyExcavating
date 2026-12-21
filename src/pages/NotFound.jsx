import { Link } from 'react-router-dom'
import { HEADER_HEIGHT } from '../components/Navbar'

export default function NotFound() {
  return (
    <main style={{ paddingTop: HEADER_HEIGHT }}>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '96px 24px' }}>
        <h1 style={{
          fontFamily: "'Barlow Condensed', sans-serif",
          fontSize: 'clamp(40px, 7vw, 72px)',
          fontWeight: 900, color: '#f0ebe3',
          textTransform: 'uppercase', lineHeight: 1, marginBottom: 20,
        }}>Page Not Found</h1>
        <p style={{ fontSize: 16, color: '#aaa', lineHeight: 1.6 }}>
          Try <Link to="/products/" style={{ color: '#f0ebe3' }}>Products &amp; Pricing</Link>,{' '}
          <Link to="/hours/" style={{ color: '#f0ebe3' }}>Hours &amp; Location</Link>, or the{' '}
          <Link to="/" style={{ color: '#f0ebe3' }}>home page</Link>.
        </p>
      </div>
    </main>
  )
}
