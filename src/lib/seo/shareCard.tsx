import { ImageResponse } from 'next/og';

export const shareSize = { width: 1200, height: 630 };

function clip(value: string, max: number) {
  const text = value.replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  return text.slice(0, max - 1).trimEnd() + '…';
}

export async function shareCard(input: {
  kicker: string;
  title: string;
  detail?: string;
  poster?: string;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#0c0c0e',
          color: '#fafafa',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '64px',
            flex: 1,
            minWidth: 0,
          }}
        >
          <div style={{ display: 'flex', color: '#facc15', fontSize: 28, fontWeight: 700 }}>
            ZYNVO
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', color: '#facc15', fontSize: 22, letterSpacing: 2 }}>
              {clip(input.kicker, 42).toUpperCase()}
            </div>
            <div
              style={{
                display: 'flex',
                marginTop: 16,
                fontSize: 58,
                fontWeight: 700,
                lineHeight: 1.05,
              }}
            >
              {clip(input.title, 72)}
            </div>
            {input.detail ? (
              <div style={{ display: 'flex', marginTop: 22, fontSize: 28, color: '#d4d4d8' }}>
                {clip(input.detail, 90)}
              </div>
            ) : null}
          </div>
          <div style={{ display: 'flex', fontSize: 22, color: '#a1a1aa' }}>zynvosocial.com</div>
        </div>
        {input.poster ? (
          <div style={{ display: 'flex', width: 460, padding: 32, alignItems: 'center', justifyContent: 'center', background: '#18181b' }}>
            {/* The whole poster stays visible, including portrait designs. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={input.poster} alt="" width={396} height={566} style={{ objectFit: 'contain' }} />
          </div>
        ) : null}
      </div>
    ),
    shareSize
  );
}
