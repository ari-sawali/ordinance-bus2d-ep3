// scenes.tsx — adegan 1-4 (flat 2D, SVG). Semua gerak dari useCurrentFrame (lokal per Sequence).
import React from 'react';
import {useCurrentFrame, interpolate, Easing, random} from 'remotion';
import cues from './cues.json';
import {Round as Stick, SeatedRound as SeatedKid} from './round2d';

export const FPS = 30;
export const clampO = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const lin = (f: number, a: number, b: number, from = 0, to = 1, easing = Easing.inOut(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], {...clampO, easing});
export const fr = (s: number) => Math.round(s * FPS);
// frame lokal dari detik absolut utk shot tertentu
export const evL = (shotId: number, absSec: number) => fr(absSec - cues.shots[shotId - 1].start);
export const shotDurF = (shotId: number) => fr(cues.shots[shotId - 1].end - cues.shots[shotId - 1].start);
export const idleBob = (f: number, seed = 0) => Math.sin(f * 0.11 + seed) * 2.2;

export const Sky: React.FC<{bands: string[]; top?: number; bottom?: number}> = ({bands, top = -400, bottom = 1500}) => {
  const h = (bottom - top) / bands.length;
  return <>{bands.map((c, i) => <rect key={i} x={-400} y={top + i * h} width={1880} height={h + 2} fill={c} />)}</>;
};

export const Houses: React.FC<{y: number; col: string; seed: string; s?: number; lit?: string}> = ({y, col, seed, s = 1, lit = '#FFC93C'}) => {
  const out: React.ReactNode[] = [];
  let x = -380;
  let i = 0;
  while (x < 1500) {
    const w = (120 + random(`${seed}w${i}`) * 130) * s;
    const h = (120 + random(`${seed}h${i}`) * 130) * s;
    out.push(<rect key={i} x={x} y={y - h} width={w} height={h} fill={col} />);
    out.push(<path key={`r${i}`} d={`M ${x - 8} ${y - h} L ${x + w / 2} ${y - h - 42 * s} L ${x + w + 8} ${y - h} Z`} fill={col} />);
    for (let k = 0; k < 3; k++) {
      if (random(`${seed}win${i}-${k}`) > 0.45) {
        out.push(<rect key={`win${i}-${k}`} x={x + 16 + k * (w / 3)} y={y - h + 30 + (k % 2) * 44 * s} width={17 * s} height={22 * s} fill={lit} opacity={0.75} />);
      }
    }
    x += w + 26 + random(`${seed}g${i}`) * 60; i++;
  }
  return <>{out}</>;
};

export const GrassTufts: React.FC<{y: number; col: string; seed: string; n?: number; sway?: number}> = ({y, col, seed, n = 16, sway = 0}) => (
  <>
    {Array.from({length: n}).map((_, i) => {
      const x = -300 + (1680 / n) * i + random(`${seed}x${i}`) * 60;
      const h = 34 + random(`${seed}h${i}`) * 42;
      const rot = Math.sin((sway ?? 0) * 0.05 + i * 1.7) * 2.4;
      return (
        <g key={i} transform={`translate(${x},${y}) rotate(${rot})`} stroke={col} strokeWidth={6} strokeLinecap="round" fill="none">
          <path d={`M 0 0 Q -8 ${-h * 0.6} -14 ${-h}`} />
          <path d={`M 0 0 Q 0 ${-h * 0.7} 2 ${-h * 1.1}`} />
          <path d={`M 0 0 Q 9 ${-h * 0.6} 15 ${-h * 0.9}`} />
        </g>
      );
    })}
  </>
);

export const CornStalk: React.FC<{x: number; y: number; s: number; col: string; sway?: number}> = ({x, y, s, col, sway = 0}) => {
  const rot = Math.sin(sway * 0.045 + x * 0.01) * 1.8;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot})`} stroke={col} fill="none">
      <path d={`M 0 0 L 0 ${-300 * s}`} strokeWidth={9 * s} strokeLinecap="round" />
      <path d={`M 0 ${-120 * s} Q ${-70 * s} ${-160 * s} ${-95 * s} ${-235 * s}`} strokeWidth={7 * s} strokeLinecap="round" />
      <path d={`M 0 ${-170 * s} Q ${70 * s} ${-215 * s} ${92 * s} ${-290 * s}`} strokeWidth={7 * s} strokeLinecap="round" />
      <path d={`M 0 ${-230 * s} Q ${-55 * s} ${-265 * s} ${-70 * s} ${-330 * s}`} strokeWidth={6 * s} strokeLinecap="round" />
      <ellipse cx={26 * s} cy={-140 * s} rx={13 * s} ry={34 * s} fill={col} stroke="none" transform={`rotate(18 ${26 * s} ${-140 * s})`} />
    </g>
  );
};

// ---------------- SHOT 1: eksterior bus senja ----------------
export const S1BusExterior: React.FC = () => {
  const f = useCurrentFrame();
  const arrive = lin(f, 0, 26, -46, 0, Easing.out(Easing.cubic));
  const bobY = Math.sin(f * 0.85) * 1.6;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Sky bands={['#2E2A4F', '#453058', '#6E4460', '#A85A50']} bottom={1240} />
      <circle cx={845} cy={1010} r={86} fill="#F2A65A" opacity={0.9} />
      <rect x={-400} y={1060} width={1880} height={190} fill="#C96F4A" opacity={0.35} />
      <Houses y={1170} col="#241F3D" seed="s1far" s={0.9} />
      <Houses y={1245} col="#2C2450" seed="s1near" s={1.25} />
      <rect x={-400} y={1240} width={1880} height={1080} fill="#37304F" />
      <rect x={-400} y={1360} width={1880} height={210} fill="#2E2947" />
      {Array.from({length: 7}).map((_, i) => (
        <rect key={i} x={-300 + i * 280} y={1452} width={130} height={13} fill="#C9A227" opacity={0.45} />
      ))}
      {/* bus */}
      <g transform={`translate(${arrive},${bobY})`}>
        <ellipse cx={540} cy={1470} rx={480} ry={30} fill="#17142A" opacity={0.55} />
        <rect x={90} y={950} width={900} height={470} rx={38} fill="#D9932E" stroke="#4A3428" strokeWidth={7} />
        <rect x={90} y={1130} width={900} height={26} fill="#B97722" />
        <text x={540} y={1010} textAnchor="middle" fontFamily="Pop" fontWeight={600} fontSize={37} fill="#4A3428" letterSpacing={6}>SCHOOL BUS</text>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={128 + i * 118} y={1035} width={96} height={140} rx={10} fill="#BFE3EA" opacity={0.88} stroke="#4A3428" strokeWidth={5} />
            {(i === 1 || i === 3) && (
              <g>
                <path d={`M ${146 + i * 118} 1175 L ${146 + i * 118} 1154 Q ${176 + i * 118} 1140 ${206 + i * 118} 1154 L ${206 + i * 118} 1175 Z`} fill={i === 1 ? '#3FA7D6' : '#E2603C'} />
                <circle cx={176 + i * 118} cy={1122} r={26} fill="#FFFBF1" stroke="#4A3428" strokeWidth={4} />
                <circle cx={167 + i * 118} cy={1120} r={2.6} fill="#3A2A22" />
                <circle cx={185 + i * 118} cy={1120} r={2.6} fill="#3A2A22" />
                <path d={`M ${170 + i * 118} 1131 Q ${176 + i * 118} 1135 ${182 + i * 118} 1131`} stroke="#3A2A22" strokeWidth={2.6} fill="none" strokeLinecap="round" />
              </g>
            )}
          </g>
        ))}
        {/* jendela sopir + Gus */}
        <rect x={742} y={1035} width={130} height={140} rx={10} fill="#BFE3EA" opacity={0.92} stroke="#4A3428" strokeWidth={5} />
        <circle cx={800} cy={1122} r={31} fill="#FFFBF1" stroke="#4A3428" strokeWidth={4} />
        <path d="M 770 1108 A 31 31 0 0 1 830 1108 Z" fill="#2E3D59" />
        <ellipse cx={838} cy={1111} rx={17} ry={4.5} fill="#24304A" />
        <circle cx={812} cy={1120} r={3} fill="#3A2A22" />
        <path d="M 806 1136 Q 812 1140 818 1136" stroke="#3A2A22" strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <path d="M 838 1175 A 40 40 0 0 1 838 1095" stroke="#4A3428" strokeWidth={8} fill="none" />
        {/* pintu */}
        <rect x={620} y={1060} width={86} height={360} rx={8} fill="#C9821F" stroke="#4A3428" strokeWidth={5} />
        <line x1={663} y1={1060} x2={663} y2={1420} stroke="#4A3428" strokeWidth={4} />
        <rect x={634} y={1085} width={58} height={120} fill="#BFE3EA" opacity={0.8} stroke="#4A3428" strokeWidth={4} />
        {/* roda + lampu */}
        <circle cx={245} cy={1422} r={63} fill="#17181F" stroke="#4A3428" strokeWidth={5} />
        <circle cx={245} cy={1422} r={25} fill="#8A8F98" />
        <circle cx={815} cy={1422} r={63} fill="#17181F" stroke="#4A3428" strokeWidth={5} />
        <circle cx={815} cy={1422} r={25} fill="#8A8F98" />
        <circle cx={972} cy={1305} r={17} fill="#FFE9A8" />
        <polygon points="985,1292 1480,1235 1480,1400 985,1320" fill="#FFE9A8" opacity={0.20} />
      </g>
      <GrassTufts y={1900} col="#1E1836" seed="s1g" n={18} sway={f} />
    </svg>
  );
};

// ---------------- SHOT 2: interior bus ----------------
const KIDS = [
  {accent: '#3FA7D6', acc: 'cap' as const, face: 'neutral' as const},
  {accent: '#E2603C', acc: 'bow' as const, face: 'happy' as const},
  {accent: '#6E8F63', acc: 'tuft' as const, face: 'neutral' as const},
  {accent: '#C9A227', acc: 'bun' as const, face: 'solemn' as const},
];
export const S2BusInterior: React.FC = () => {
  const f = useCurrentFrame();
  const durF = shotDurF(2);
  const pan = lin(f, 0, durF, 30, -400);
  const bobY = Math.sin(f * 0.85) * 1.4;
  const glance = f > durF * 0.72 ? Math.min(1, (f - durF * 0.72) / 8) : 0;
  const seatX = [110, 320, 530, 740, 950];
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <rect x={-400} y={-400} width={1880} height={2720} fill="#E6D7B8" />
      <rect x={-400} y={880} width={1880} height={1440} fill="#77644A" />
      <rect x={-400} y={1560} width={1880} height={760} fill="#5C4B36" />
      <g transform={`translate(${pan},${bobY})`}>
        {/* strip jendela + pemandangan lewat */}
        <rect x={-60} y={270} width={1560} height={380} fill="#453058" />
        <g transform={`translate(${-(f * 2.6 % 560)},0)`}>
          <Houses y={640} col="#241F3D" seed="s2win" s={0.8} />
          <g transform="translate(1120,0)"><Houses y={640} col="#241F3D" seed="s2win" s={0.8} /></g>
        </g>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={-60 + i * 195} y={262} width={16} height={396} fill="#77644A" />
        ))}
        <rect x={-60} y={650} width={1560} height={18} fill="#77644A" />
        {/* anak-anak duduk */}
        {seatX.slice(0, 4).map((x, i) => (
          <SeatedKid key={i} x={x + 78} y={1005 + idleBob(f, i * 2.1)} s={1.05} accent={KIDS[i].accent} accessory={KIDS[i].acc} face={KIDS[i].face} />
        ))}
        {/* Extra Kid: kursi terakhir, hitam, tanpa wajah */}
        <SeatedKid x={seatX[4] + 78} y={1005} s={1.05} accent="#0B0B0E" black />
        {/* sandaran kursi (menutup badan) */}
        {seatX.map((x, i) => (
          <g key={i}>
            <rect x={x} y={1065} width={156} height={350} rx={30} fill="#5B7A99" stroke="#2E4055" strokeWidth={6} />
            <rect x={x + 14} y={1085} width={128} height={60} rx={22} fill="#6E8CAE" />
          </g>
        ))}
        {/* Gus + setir + kaca spion */}
        <SeatedKid x={1305} y={985 + idleBob(f, 5)} s={1.5} accent="#2E3D59" accessory="driver" face={glance > 0.4 ? 'count' : 'neutral'} />
        <rect x={1215} y={1050} width={190} height={370} rx={30} fill="#54687F" stroke="#2E4055" strokeWidth={6} />
        <circle cx={1425} cy={1150} r={58} fill="none" stroke="#23232E" strokeWidth={11} />
        <line x1={1425} y1={1150} x2={1380} y2={1115} stroke="#23232E" strokeWidth={9} />
        <line x1={1425} y1={1150} x2={1470} y2={1115} stroke="#23232E" strokeWidth={9} />
        <line x1={1425} y1={1150} x2={1425} y2={1205} stroke="#23232E" strokeWidth={9} />
        <line x1={1300} y1={760} x2={1300} y2={880} stroke="#23232E" strokeWidth={8} />
        <g transform={`rotate(${glance * -7} 1300 730)`}>
          <rect x={1218} y={672} width={164} height={104} rx={16} fill="#BFE3EA" stroke="#23232E" strokeWidth={7} />
          <circle cx={1258} cy={730} r={13} fill="#2A2440" />
          <circle cx={1305} cy={724} r={13} fill="#2A2440" />
          <circle cx={1350} cy={730} r={13} fill="#0B0B0E" />
        </g>
      </g>
    </svg>
  );
};

// ---------------- SHOT 3: halte terakhir, tak ada rumah ----------------
export const S3LastStop: React.FC = () => {
  const f = useCurrentFrame();
  const doorF = evL(3, cues.ev.door_open);
  const [w0, w1] = [evL(3, cues.ev.walk3[0]), evL(3, cues.ev.walk3[1])];
  const doorOpen = lin(f, doorF, doorF + 9, 0, 1, Easing.out(Easing.cubic));
  const walkP = lin(f, w0, w1, 0, 1, Easing.inOut(Easing.quad));
  const kidX = 872 + walkP * 210;
  const kidY = 1505 + (f > doorF + 6 && f < w0 ? Math.sin((f - doorF) * 0.5) * 7 : 0);
  const walking = f >= w0 && f <= w1;
  const kidOpacity = lin(f, w1 - 12, w1 + 4, 1, 0);
  const kidVisible = f > doorF + 5;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Sky bands={['#241F42', '#3B2A52', '#5E3A5C']} bottom={1180} />
      {Array.from({length: 26}).map((_, i) => (
        <circle key={i} cx={random(`s3st${i}`) * 1080} cy={random(`s3sty${i}`) * 620} r={2.4} fill="#FFF" opacity={0.35 + random(`s3sto${i}`) * 0.3} />
      ))}
      <rect x={-400} y={1150} width={1880} height={1170} fill="#2C2144" />
      <rect x={-400} y={1300} width={1880} height={225} fill="#2A2440" />
      {Array.from({length: 6}).map((_, i) => (
        <rect key={i} x={-260 + i * 290} y={1400} width={120} height={12} fill="#C9A227" opacity={0.35} />
      ))}
      {/* pagar jarang di kiri */}
      {[60, 240, 420].map((x, i) => (
        <g key={i} stroke="#17122B" strokeWidth={9}>
          <line x1={x} y1={1180} x2={x} y2={1300} />
        </g>
      ))}
      <line x1={20} y1={1215} x2={470} y2={1215} stroke="#17122B" strokeWidth={5} />
      {/* rambu halte */}
      <rect x={232} y={1010} width={10} height={300} fill="#17122B" />
      <rect x={176} y={920} width={122} height={96} rx={12} fill="#3D4E6B" stroke="#17122B" strokeWidth={5} />
      <text x={237} y={962} textAnchor="middle" fontFamily="Pop" fontWeight={600} fontSize={30} fill="#E8E4D8">BUS</text>
      <text x={237} y={996} textAnchor="middle" fontFamily="Pop" fontWeight={600} fontSize={30} fill="#E8E4D8">STOP</text>
      {/* bus (diam, pintu depan kanan) */}
      <g>
        <ellipse cx={640} cy={1520} rx={430} ry={26} fill="#17142A" opacity={0.55} />
        <rect x={180} y={1010} width={820} height={420} rx={34} fill="#C9821F" stroke="#4A3428" strokeWidth={7} />
        <rect x={180} y={1170} width={820} height={24} fill="#A5661A" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={214 + i * 112} y={1080} width={90} height={128} rx={9} fill="#9FB8C4" opacity={0.75} stroke="#4A3428" strokeWidth={5} />
        ))}
        <rect x={672} y={1080} width={110} height={128} rx={9} fill="#9FB8C4" opacity={0.8} stroke="#4A3428" strokeWidth={5} />
        <circle cx={716} cy={1155} r={24} fill="#23232E" />
        {/* pintu: panel geser + cahaya interior */}
        <rect x={806} y={1105} width={88} height={325} fill="#FFC93C" opacity={0.28 + doorOpen * 0.6} />
        <g transform={`translate(${doorOpen * 52},0)`}>
          <rect x={806} y={1105} width={84} height={325} rx={7} fill="#B97722" stroke="#4A3428" strokeWidth={5} />
          <rect x={820} y={1125} width={56} height={105} fill="#9FB8C4" opacity={0.75} stroke="#4A3428" strokeWidth={4} />
        </g>
        <circle cx={330} cy={1432} r={56} fill="#17181F" stroke="#4A3428" strokeWidth={5} />
        <circle cx={330} cy={1432} r={22} fill="#8A8F98" />
        <circle cx={880} cy={1432} r={56} fill="#17181F" stroke="#4A3428" strokeWidth={5} />
        <circle cx={880} cy={1432} r={22} fill="#8A8F98" />
        <circle cx={982} cy={1330} r={15} fill="#FFE9A8" />
      </g>
      {/* Extra Kid turun & jalan ke ladang */}
      {kidVisible && (
        <Stick x={kidX} y={kidY} h={330} accessory="black" walk={walking ? f * 0.30 : undefined} opacity={kidOpacity} />
      )}
      {/* jagung kanan (menelan si anak) */}
      {[790, 860, 935, 1010, 1085, 1150].map((x, i) => (
        <CornStalk key={i} x={x} y={1560} s={1.05 + (i % 3) * 0.16} col="#1E1533" sway={f + i * 3} />
      ))}
      <GrassTufts y={1895} col="#1A1330" seed="s3g" n={16} sway={f} />
    </svg>
  );
};

// ---------------- SHOT 4: hitungan 23 naik / 24 turun ----------------
const STREAM_KIDS = [
  {accent: '#3FA7D6', acc: 'tuft' as const}, {accent: '#C8372D', acc: 'cap' as const},
  {accent: '#6E8F63', acc: 'tuft' as const}, {accent: '#E2603C', acc: 'bow' as const},
  {accent: '#C9A227', acc: 'tuft' as const}, {accent: '#8A6FB8', acc: 'bow' as const},
];
export const S4Counting: React.FC = () => {
  const f = useCurrentFrame();
  const [b0, b1] = [evL(4, cues.ev.board[0]), evL(4, cues.ev.board[1])];
  const [o0, o1] = [evL(4, cues.ev.off[0]), evL(4, cues.ev.off[1])];
  const onCount = f < b0 ? 0 : f >= b1 ? 23 : Math.floor(lin(f, b0, b1, 0, 23, Easing.linear));
  const offCount = f < o0 ? 0 : f >= o1 ? 24 : Math.floor(lin(f, o0, o1, 0, 24, Easing.linear));
  const evening = lin(f, b1 + 2, o0 + 10, 0, 1);
  const phase = f < o0 - 6 ? 'ON' : 'OFF';
  const count = phase === 'ON' ? onCount : offCount;
  const is24 = phase === 'OFF' && offCount >= 24;
  const shakeX = is24 ? Math.sin((f - o1) * 2.6) * Math.max(0, 12 - (f - o1)) * 0.7 : 0;
  const gusFace = is24 ? 'worried' : 'count';
  const scratch = (f >= b0 && f <= b1) || (f >= o0 && f <= o1) ? Math.sin(f * 2.4) * 0.16 : 0;

  // aliran anak: spawn tiap 13 frame selama jendela hitung; jalan 30 frame
  const streamKid = (spawnF: number, dirIn: boolean, variant: number, black = false) => {
    const age = f - spawnF;
    if (age < 0 || age > 34) return null;
    const p = age / 30;
    const x = dirIn ? interpolate(p, [0, 1], [1120, 585]) : interpolate(p, [0, 1], [585, 1120]);
    const stepIn = dirIn ? lin(age, 26, 34, 0, 1) : lin(age, 0, 8, 0, 1);
    const y = 1470 - stepIn * 26;
    const op = dirIn ? lin(age, 27, 34, 1, 0) : lin(age, 26, 34, 1, 0);
    const v = STREAM_KIDS[variant % STREAM_KIDS.length];
    if (black) return <Stick key={spawnF} x={x} y={y} h={300} accessory="black" walk={f * 0.32} opacity={op} flip={!dirIn} />;
    return <Stick key={spawnF} x={x} y={y} h={300} color="#23232E" accent={v.accent} accessory={v.acc} walk={f * 0.32} opacity={op} flip={!dirIn} />;
  };
  const kids: React.ReactNode[] = [];
  for (let k = 0; ; k++) {
    const sIn = b0 + 4 + k * 13;
    if (sIn > b1 - 6) break;
    kids.push(streamKid(sIn, true, k));
  }
  for (let k = 0; ; k++) {
    const sOut = o0 + 2 + k * 11;
    if (sOut > o1 - 30) break;
    kids.push(streamKid(sOut, false, k + 2));
  }
  // sosok hitam terakhir keluar perlahan tepat di ujung OFF
  if (f >= o1 - 34 && f <= o1 + 26) {
    const age = f - (o1 - 34);
    const p = Math.min(1, age / 40);
    const x = interpolate(p, [0, 1], [585, 900]);
    kids.push(<Stick key="blacklast" x={x} y={1444 + lin(age, 0, 8, 0, 1) * 26} h={305} accessory="black" walk={age < 40 ? f * 0.22 : undefined} />);
  }

  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Sky bands={['#8FD3E8', '#BFE0D8', '#F7D08A']} bottom={1200} />
      <rect x={-400} y={0} width={1880} height={2320} fill="#3B2A52" opacity={evening * 0.42} />
      <Houses y={1210} col="#5E7263" seed="s4h" s={1.05} />
      <rect x={-400} y={1200} width={1880} height={1120} fill="#4A4258" />
      <rect x={-400} y={1330} width={1880} height={200} fill="#3B3550" />
      {/* bus parsial (depan) dengan pintu terbuka */}
      <g>
        <rect x={430} y={960} width={760} height={440} rx={34} fill="#D9932E" stroke="#4A3428" strokeWidth={7} />
        <rect x={430} y={1150} width={760} height={24} fill="#B97722" />
        <rect x={880} y={1015} width={150} height={140} rx={10} fill="#BFE3EA" opacity={0.9} stroke="#4A3428" strokeWidth={5} />
        <circle cx={950} cy={1108} r={28} fill="#23232E" />
        <rect x={452} y={1050} width={96} height={350} fill="#FFC93C" opacity={0.30} />
        <g transform="translate(52,0)">
          <rect x={452} y={1050} width={92} height={350} rx={7} fill="#B97722" stroke="#4A3428" strokeWidth={5} />
          <rect x={466} y={1070} width={60} height={110} fill="#BFE3EA" opacity={0.8} stroke="#4A3428" strokeWidth={4} />
        </g>
        <circle cx={1010} cy={1402} r={58} fill="#17181F" stroke="#4A3428" strokeWidth={5} />
        <circle cx={1010} cy={1402} r={23} fill="#8A8F98" />
        <rect x={430} y={960} width={760} height={440} rx={34} fill="#2E2A4F" opacity={evening * 0.30} />
      </g>
      {/* Gus + papan tally */}
      <g transform={`translate(0,${idleBob(f, 2)})`}>
        <Stick x={320} y={1470} h={430} color="#23232E" accent="#2E3D59" shirt="#41618F" accessory="driver" face={gusFace} armPose="tally" />
      </g>
      <g transform={`translate(448,${1312 + Math.sin(f * 2.4) * 2}) rotate(${scratch * 20})`}>
        <rect x={-14} y={-58} width={86} height={112} rx={8} fill="#E8E4D8" stroke="#23232E" strokeWidth={5} />
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={2} y1={-34 + i * 24} x2={56} y2={-34 + i * 24} stroke="#8A8F98" strokeWidth={5} />
        ))}
      </g>
      {kids}
      {/* papan hitungan */}
      <g transform={`translate(${shakeX},0)`}>
        <rect x={300} y={592} width={480} height={238} rx={26} fill="#17142A" opacity={0.88} stroke={is24 ? '#FF6B5E' : '#C9A227'} strokeWidth={7} />
        <text x={540} y={676} textAnchor="middle" fontFamily="Pop" fontWeight={600} fontSize={46} fill="#E8E4D8" letterSpacing={8}>
          {phase === 'ON' ? 'BOARDED' : 'GOT OFF'}
        </text>
        <text x={540} y={802} textAnchor="middle" fontFamily="Pop" fontWeight={900} fontSize={128} fill={is24 ? '#FF6B5E' : '#FFFFFF'}>
          {count}
        </text>
      </g>
    </svg>
  );
};
