import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, useCurrentFrame, staticFile, Easing, delayRender, continueRender} from 'remotion';
import cues from './cues.json';
import {S1BusExterior, S2BusInterior, S3LastStop, S4Counting, fr, clampO, lin} from './scenes';
import {S5Cornfield, S6DoorField, S7DoorClose, S8TurnReveal, S9FinalRoad} from './scenes2';

export const FPS = 30, W = 1080, H = 1920;
const spr = (frame: number, delay = 0, damping = 11, stiffness = 170) =>
  spring({frame: Math.max(0, frame - delay), fps: FPS, config: {damping, stiffness, mass: 0.7}});

export const useFonts = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    Promise.all([
      new FontFace('Pop', `url(${staticFile('pop-900.woff2')})`, {weight: '900'}).load(),
      new FontFace('Pop', `url(${staticFile('pop-600.woff2')})`, {weight: '600'}).load(),
    ]).then((fs) => { fs.forEach((x) => (document as any).fonts.add(x)); continueRender(h); })
      .catch((e) => { console.error(e); continueRender(h); });
  }, [h]);
};

const CAMS: Record<number, {z0: number; z1: number; fx: number; fy: number}> = {
  1: {z0: 1.03, z1: 1.10, fx: 540, fy: 1120},
  2: {z0: 1.02, z1: 1.07, fx: 620, fy: 1020},
  3: {z0: 1.02, z1: 1.08, fx: 700, fy: 1280},
  4: {z0: 1.04, z1: 1.05, fx: 560, fy: 1100},
  5: {z0: 1.05, z1: 1.09, fx: 500, fy: 1380},
  6: {z0: 1.00, z1: 1.13, fx: 830, fy: 1240},
  7: {z0: 1.05, z1: 1.13, fx: 580, fy: 1000},
  8: {z0: 1.00, z1: 1.20, fx: 560, fy: 1180},
  9: {z0: 1.02, z1: 1.07, fx: 560, fy: 1330},
};

const Cam: React.FC<{shot: number; durF: number; children: React.ReactNode}> = ({shot, durF, children}) => {
  const f = useCurrentFrame();
  const c = CAMS[shot];
  const z = lin(f, 0, durF, c.z0, c.z1, Easing.inOut(Easing.quad));
  const tx = z * (540 - c.fx);
  const ty = z * (960 - c.fy) * 0.55;
  const dip = Math.min(
    interpolate(f, [0, 7], [0, 1], clampO),
    interpolate(f, [durF - 7, durF], [1, 0], clampO),
  );
  return (
    <AbsoluteFill style={{opacity: dip}}>
      <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${z})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const KineticWords: React.FC<{text: string; frame: number; delay?: number; size: number; color: string; stagger?: number}> =
({text, frame, delay = 0, size, color, stagger = 3}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: size * 0.25, fontFamily: 'Pop', fontWeight: 900, fontSize: size, lineHeight: 1.05, color}}>
    {text.split(' ').map((w, i) => {
      const p = spr(frame, delay + i * stagger, 10, 190);
      return (
        <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.12}}>
          <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 115}%) rotate(${(1 - p) * 6}deg)`}}>{w}</span>
        </span>
      );
    })}
  </div>
);

const OUTLINE = '3px 3px 0 #101018, -3px 3px 0 #101018, 3px -3px 0 #101018, -3px -3px 0 #101018, 0 6px 0 #101018, 0 -3px 0 #101018, 3px 0 0 #101018, -3px 0 0 #101018';

const Title: React.FC = () => {
  const f = useCurrentFrame();
  const out = lin(f, fr(cues.shots[0].end - cues.shots[0].start) - 10, fr(cues.shots[0].end - cues.shots[0].start), 1, 0);
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', top: 190, left: 60, right: 60, textAlign: 'center'}}>
        <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: 44, letterSpacing: 14, color: '#C9A227', textShadow: OUTLINE, opacity: lin(f, 2, 12)}}>
          IN THIS TOWN,
        </div>
        <div style={{marginTop: 26}}>
          <KineticWords text="THE BUS DROPS OFF" frame={f} delay={8} size={84} color="#FFFFFF" />
        </div>
        <div style={{marginTop: 6}}>
          <KineticWords text="ONE EXTRA KID" frame={f} delay={17} size={118} color="#FFC93C" />
        </div>
        <div style={{marginTop: 6}}>
          <KineticWords text="EVERY FRIDAY." frame={f} delay={26} size={84} color="#FFFFFF" />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const ch = cues.chunks.find((c) => t >= c.t0 && t < c.t1);
  if (!ch || ch.seg === 1) return null;
  const big = ch.seg === 12;
  const local = fr(t - ch.t0);
  const p = spr(local, 0, 12, 200);
  return (
    <div style={{position: 'absolute', top: big ? 300 : 252, left: 50, right: 50, textAlign: 'center', zIndex: 15}}>
      <span style={{
        display: 'inline-block', fontFamily: 'Pop', fontWeight: 900,
        fontSize: big ? 74 : 56, lineHeight: 1.12,
        color: big ? '#FFD98A' : '#FFFFFF', textShadow: OUTLINE,
        transform: `scale(${0.92 + 0.08 * p})`,
      }}>{ch.text}</span>
    </div>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const cardF = fr(cues.ev.endcard_at);
  if (f < cardF) return null;
  const lf = f - cardF;
  const p = spr(lf, 0, 12, 160);
  return (
    <AbsoluteFill style={{zIndex: 16}}>
      <AbsoluteFill style={{background: '#0B0B14', opacity: lin(lf, 0, 10, 0, 0.45)}} />
      <div style={{position: 'absolute', top: 620, left: 60, right: 60, textAlign: 'center', transform: `scale(${0.9 + 0.1 * p})`, opacity: lin(lf, 0, 8)}}>
        <div style={{fontFamily: 'Pop', fontWeight: 900, fontSize: 96, lineHeight: 1.08, color: '#FFFFFF', textShadow: OUTLINE}}>
          Would YOU<br />get on<br />the bus?
        </div>
        <div style={{marginTop: 44, fontFamily: 'Pop', fontWeight: 600, fontSize: 37, letterSpacing: 5, color: '#C9A227'}}>
          ORDINANCE No. 13 — EVERY TOWN HAS ONE RULE
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<number, React.FC> = {
  1: S1BusExterior, 2: S2BusInterior, 3: S3LastStop, 4: S4Counting,
  5: S5Cornfield, 6: S6DoorField, 7: S7DoorClose, 8: S8TurnReveal, 9: S9FinalRoad,
};

export const Main: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const total = fr(cues.dur);
  return (
    <AbsoluteFill style={{background: '#120D24'}}>
      <Audio src={staticFile('mix.wav')} />
      {cues.shots.map((sh) => {
        const from = fr(sh.start), durF = fr(sh.end - sh.start);
        const S = SCENES[sh.id];
        return (
          <Sequence key={sh.id} from={from} durationInFrames={durF}>
            <Cam shot={sh.id} durF={durF}><S /></Cam>
          </Sequence>
        );
      })}
      <Sequence from={0} durationInFrames={fr(cues.shots[0].end)}><Title /></Sequence>
      <Captions />
      <EndCard />
      {/* vignette + grain kertas */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, transparent 55%, rgba(5,4,12,0.42) 100%)', zIndex: 18, pointerEvents: 'none'}} />
      <svg width={W} height={H} style={{position: 'absolute', zIndex: 19, pointerEvents: 'none', opacity: 0.05}}>
        <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={H} filter="url(#gr)" />
      </svg>
      <AbsoluteFill style={{background: '#000', opacity: lin(frame, total - 16, total), zIndex: 20}} />
      <AbsoluteFill style={{background: '#000', opacity: lin(frame, 0, 6, 1, 0), zIndex: 20}} />
    </AbsoluteFill>
  );
};
