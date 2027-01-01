import { ImageResponse } from 'next/og';
import { mapSvg } from '@/lib/map-picture';

export const alt = 'A weather map with a storm. See the storm before your client does.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Picture() {
  const map = `data:image/svg+xml;base64,${Buffer.from(mapSvg([1014, 966, 1028, 997, 1024], size)).toString('base64')}`;
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'flex-end', padding: 48, backgroundImage: `url(${map})` }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: 780, padding: '36px 44px 40px', borderRadius: 28, background: '#13203a', color: '#ffffff' }}>
          <div style={{ fontSize: 72, lineHeight: 1.02, letterSpacing: '-0.03em', fontWeight: 700 }}>See the storm before your client does.</div>
          <div style={{ marginTop: 20, fontSize: 30, color: '#c9d4e2' }}>A weather map for marketing agencies</div>
        </div>
      </div>
    ),
    size
  );
}
