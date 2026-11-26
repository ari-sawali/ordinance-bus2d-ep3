// scenes2.tsx — adegan 5-9 (ladang jagung, pintu, ketukan, reveal, jalan akhir).
import React from 'react';
import {useCurrentFrame, interpolate, Easing, random} from 'remotion';
import cues from './cues.json';
import {Round as Stick, RoundFront as StickFront} from './round2d';
import {Sky, GrassTufts, CornStalk, lin, evL, clampO} from './scenes';

// ---------------- SHOT 5: mengikuti lewat ladang jagung ----------------
export const S5Cornfield: React.FC = () => {
  const f = useCurrentFrame();
  const [w0, w1] = [evL(5, cues.ev.walk5[0]), evL(5, cues.ev.walk5[1])];
  const p = lin(f, w0, w1, 0, 1, Easing.inOut(Easing.quad));
  const extraX = 430 + p * 260;
  const jimX = 140 + p * 265;
  const walking = f >= w0 && f <= w1;
  const fgOff = -(f * 5.2 % 520);
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Sky bands={['#33254E', '#54355C', '#7A4A63']} bottom={1180} />
      <path d="M 905 235 A 62 62 0 1 0 905 360 A 48 48 0 1 1 905 235" fill="#E8E4D8" opacity={0.85} />
      {/* barisan jagung jauh */}
      {Array.from({length: 15}).map((_, i) => (
        <CornStalk key={i} x={-260 + i * 128} y={1250} s={0.62} col="#453064" sway={f + i * 2} />
      ))}
      <rect x={-400} y={1180} width={1880} height={1140} fill="#2E2148" />
      <rect x={-400} y={1440} width={1880} height={170} fill="#3D2C5E" />
      {/* jagung tengah di tepi jalan setapak */}
      {[60, 330, 620, 905].map((x, i) => (
        <CornStalk key={i} x={x} y={1470} s={0.85} col="#2A1C42" sway={f + i * 4} />
      ))}
      {[200, 480, 770, 1020].map((x, i) => (
        <CornStalk key={i} x={x} y={1660} s={0.95} col="#2A1C42" sway={f + i * 3} />
      ))}
      {/* Extra Kid di depan, Jimmy mengintai di belakang */}
      <ellipse cx={jimX} cy={1400} rx={200} ry={260} fill="#8A7AB8" opacity={0.10} />
      <Stick x={extraX} y={1565} h={325} accessory="black" walk={walking ? f * 0.30 : undefined} />
      <g transform={`translate(${jimX},1565) scale(1,0.94) translate(${-jimX},-1565)`}>
        <Stick x={jimX} y={1565} h={292} color="#62627E" accent="#C8372D" shirt="#F2B33D" accessory="cap" face="scared" lean={7} walk={walking ? f * 0.30 + 0.4 : undefined} bob={Math.sin(f * 0.13) * 1.6} />
      </g>
      {/* jagung foreground raksasa lewat (parallax) */}
      <g transform={`translate(${fgOff},0)`}>
        {[0, 1, 2, 3, 4].map((i) => (
          <CornStalk key={i} x={120 + i * 520} y={1960} s={1.9} col="#180F2C" sway={f + i * 5} />
        ))}
      </g>
      <rect x={-400} y={-400} width={1880} height={400} fill="#241A3E" opacity={0.25} />
    </svg>
  );
};

// ---------------- SHOT 6: pintu berdiri sendiri di ladang ----------------
export const S6DoorField: React.FC = () => {
  const f = useCurrentFrame();
  const [w0, w1] = [evL(6, cues.ev.walk6[0]), evL(6, cues.ev.walk6[1])];
  const p = lin(f, w0, w1, 0, 1, Easing.inOut(Easing.quad));
  const extraX = 250 + p * 430;
  const walking = f >= w0 && f <= w1;
  const glint = Math.max(0, Math.sin(Math.max(0, f - w1 - 40) * 0.09)) * (f > w1 + 40 ? 1 : 0);
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Sky bands={['#2C2148', '#4A3058', '#6E4460']} bottom={1160} />
      <rect x={-400} y={1120} width={1880} height={1200} fill="#2A1E44" />
      {/* Jimmy mengintip dari balik pagar (digambar sebelum pagar) */}
      <Stick x={168} y={1352} h={330} color="#45455E" accent="#C8372D" shirt="#F2B33D" accessory="cap" face="worried" bob={Math.sin(f * 0.1) * 1.5} />
      {/* pintu + kusen */}
      <g>
        <ellipse cx={872} cy={1512} rx={150} ry={20} fill="#170F2A" opacity={0.6} />
        <rect x={778} y={1052} width={26} height={460} fill="#3E2C1C" />
        <rect x={952} y={1052} width={26} height={460} fill="#3E2C1C" />
        <rect x={778} y={1032} width={200} height={26} fill="#3E2C1C" />
        <rect x={796} y={1058} width={164} height={446} fill="#6E4A2C" stroke="#3E2C1C" strokeWidth={6} />
        {[838, 880, 922].map((x, i) => (
          <line key={i} x1={x} y1={1066} x2={x} y2={1496} stroke="#59391F" strokeWidth={4} />
        ))}
        <rect x={796} y={1148} width={164} height={20} fill="#59391F" />
        <rect x={796} y={1392} width={164} height={20} fill="#59391F" />
        <circle cx={934} cy={1290} r={11} fill="#C9A227" stroke="#3E2C1C" strokeWidth={3} />
        <circle cx={934} cy={1308} r={3.4} fill="#2A1A0C" />
        {glint > 0.03 && (
          <g opacity={glint} stroke="#FFE9A8" strokeWidth={3} strokeLinecap="round">
            <line x1={934 - 16} y1={1290} x2={934 + 16} y2={1290} />
            <line x1={934} y1={1290 - 16} x2={934} y2={1290 + 16} />
          </g>
        )}
      </g>
      {/* Extra Kid jalan mendekati pintu */}
      <Stick x={extraX} y={1505} h={330} accessory="black" walk={walking ? f * 0.30 : undefined} />
      {/* pagar (menutup tubuh Jimmy sebagian) */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const x = -30 + i * 178;
        if (x > 590 && x < 750) return null;
        return <rect key={i} x={x} y={1150} width={17} height={205} fill="#17122B" />;
      })}
      <line x1={-40} y1={1230} x2={1120} y2={1230} stroke="#100C1E" strokeWidth={5} />
      <line x1={-40} y1={1300} x2={1120} y2={1300} stroke="#100C1E" strokeWidth={5} />
      <GrassTufts y={1700} col="#201638" seed="s6g" n={15} sway={f} />
      <GrassTufts y={1870} col="#1A1230" seed="s6g2" n={13} sway={f + 9} />
    </svg>
  );
};

// ---------------- SHOT 7: close-up pintu, ketukan ----------------
export const S7DoorClose: React.FC = () => {
  const f = useCurrentFrame();
  const knocks = cues.ev.knocks.map((k) => evL(7, k));
  const backs = cues.ev.backs.map((b) => evL(7, b));
  const jit = (times: number[], amp: number, len = 13) => {
    let v = 0;
    for (const kf of times) {
      const d = f - kf;
      if (d >= 0 && d < len) v += Math.sin(d * 2.3) * (len - d) / len * amp;
    }
    return v;
  };
  const doorX = jit(knocks, 4.5) + jit(backs, 2.5, 18);
  const seamW = f < backs[0] ? 0 : f < backs[1] ? 7 : 13;
  const seamGrow = f >= backs[0] ? Math.min(1, (f - backs[0]) / 10) : 0;
  // tangan mengetuk: angkat sebelum ketuk pertama, hentak di tiap ketukan
  const raise = lin(f, knocks[0] - 16, knocks[0] - 3, 0, 1, Easing.out(Easing.cubic));
  let strike = 0;
  for (const kf of knocks) {
    const d = f - kf;
    if (d >= -4 && d < 3) strike = Math.max(strike, d < 0 ? (d + 4) / 4 : 1 - d / 3);
  }
  const handX = 470 + raise * 60 + strike * 42;
  const handY = 1150 - raise * 190 + strike * 26;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <rect x={-400} y={-400} width={1880} height={2720} fill="#171126" />
      <rect x={-400} y={1500} width={1880} height={820} fill="#120C22" />
      {/* kusen */}
      <rect x={196} y={290} width={44} height={1400} fill="#2E2013" />
      <rect x={916} y={290} width={44} height={1400} fill="#2E2013" />
      <rect x={196} y={252} width={764} height={44} fill="#2E2013" />
      {/* pintu */}
      <g transform={`translate(${doorX},0)`}>
        <rect x={240} y={296} width={676} height={1394} fill="#6E4A2C" stroke="#3E2C1C" strokeWidth={8} />
        {[374, 508, 642, 776].map((x, i) => (
          <line key={i} x1={x} y1={310} x2={x} y2={1676} stroke="#59391F" strokeWidth={6} />
        ))}
        <rect x={240} y={560} width={676} height={34} fill="#59391F" />
        <rect x={240} y={1330} width={676} height={34} fill="#59391F" />
        <path d="M 240 296 L 916 1690" stroke="#59391F" strokeWidth={26} opacity={0.55} />
        <circle cx={848} cy={1005} r={17} fill="#C9A227" stroke="#3E2C1C" strokeWidth={4} />
        <circle cx={848} cy={1032} r={5} fill="#2A1A0C" />
        {/* celah gelap di sisi kanan (membesar setelah ketukan balasan) */}
        <rect x={916 - seamW * seamGrow} y={296} width={seamW * seamGrow + 2} height={1394} fill="#05030A" />
      </g>
      {/* debu beterbangan saat ketukan */}
      {knocks.map((kf, ki) => {
        const d = f - kf;
        if (d < 0 || d > 13) return null;
        const p = d / 13;
        return [0, 1, 2].map((j) => (
          <circle key={`d${ki}-${j}`} cx={330 + ki * 190 + j * 60 + p * (30 + j * 14)} cy={300 - p * 46 - j * 12}
            r={5 + p * 17} fill="#CBB593" opacity={0.4 * (1 - p)} />
        ));
      })}
      {/* Extra Kid dari belakang: kepala + bahu + lengan mengetuk */}
      <g>
        <path d="M 120 1920 L 120 1740 Q 300 1620 470 1740 L 470 1920 Z" fill="#35353C" />
        <circle cx={295} cy={1565} r={98} fill="#E4E5E7" stroke="#55565C" strokeWidth={5} />
        <path d={`M 400 1700 Q ${(400 + handX) / 2 + 30} ${(1700 + handY) / 2 - 60} ${handX} ${handY}`} stroke="#35353C" strokeWidth={46} fill="none" strokeLinecap="round" />
        <circle cx={handX} cy={handY} r={26} fill="#E4E5E7" />
      </g>
      {/* kabut tipis merayap dari bawah pintu setelah balasan kedua */}
      {f > backs[1] && (
        <ellipse cx={580} cy={1705} rx={330} ry={30} fill="#E8E4D8" opacity={Math.min(0.10, (f - backs[1]) / 300)} />
      )}
    </svg>
  );
};

// ---------------- SHOT 8: dia berbalik ----------------
export const S8TurnReveal: React.FC = () => {
  const f = useCurrentFrame();
  const turnF = evL(8, cues.ev.turn_at);
  const flipP = lin(f, turnF, turnF + 9, 0, 1, Easing.inOut(Easing.quad));
  const profileScale = flipP < 0.5 ? 1 - flipP * 2 : 0;
  const frontScale = flipP > 0.5 ? (flipP - 0.5) * 2 : 0;
  const jimIn = lin(f, turnF + 5, turnF + 30, 0, 1, Easing.out(Easing.cubic));
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Sky bands={['#120D24', '#1B1434', '#241A3E']} bottom={1200} />
      <rect x={-400} y={1150} width={1880} height={1170} fill="#1B1430" />
      {/* pintu di kiri, gelap tanpa detail */}
      <rect x={-70} y={760} width={230} height={740} fill="#241A38" />
      <rect x={-70} y={760} width={230} height={740} fill="none" stroke="#0E0A1C" strokeWidth={8} />
      <circle cx={128} cy={1150} r={9} fill="#0E0A1C" />
      {/* lingkaran tanah sedikit lebih terang di belakang figur */}
      <ellipse cx={580} cy={1490} rx={330} ry={300} fill="#2A2145" opacity={0.55} />
      {/* Jimmy tampak depan, mundur ketakutan */}
      {jimIn > 0 && (
        <g opacity={jimIn}>
          <StickFront x={272 - jimIn * 42} y={1575} h={305} color="#7A7A96" accent="#C8372D" shirt="#F2B33D" accessory="cap" face="scared" sweat tilt={-3} />
        </g>
      )}
      {/* Extra Kid: profil -> berbalik -> tampak depan tanpa wajah */}
      {profileScale > 0.01 && (
        <g transform={`translate(580,1505) scale(${profileScale},1) translate(-580,-1505)`}>
          <Stick x={580} y={1505} h={435} accessory="black" flip bob={Math.sin(f * 0.09) * 1.6} />
        </g>
      )}
      {frontScale > 0.01 && (
        <g transform={`translate(580,1505) scale(${frontScale},1) translate(-580,-1505)`}>
          <StickFront x={580} y={1505} h={435} accessory="black" tilt={-4} />
        </g>
      )}
      <GrassTufts y={1830} col="#120C22" seed="s8g" n={14} sway={f} />
    </svg>
  );
};

// ---------------- SHOT 9: jalan kosong, bus mendekat ----------------
export const S9FinalRoad: React.FC = () => {
  const f = useCurrentFrame();
  const lightsF = evL(9, cues.ev.lights_at);
  const cardF = evL(9, cues.ev.endcard_at);
  const approach = lin(f, lightsF, cardF + 40, 0, 1, Easing.in(Easing.quad));
  const busW = 60 + approach * 300;
  const busH = 42 + approach * 175;
  const spread = 48 - approach * 16;
  const lightR = 4 + approach * 13;
  const busY = 1446;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Sky bands={['#0F1730', '#1B2A4A', '#33507A']} bottom={1250} />
      {Array.from({length: 30}).map((_, i) => (
        <circle key={i} cx={random(`s9st${i}`) * 1080} cy={random(`s9sty${i}`) * 700} r={2.2} fill="#FFF" opacity={0.3 + random(`s9sto${i}`) * 0.3} />
      ))}
      <rect x={-400} y={1180} width={1880} height={90} fill="#7A86A8" opacity={0.28} />
      <rect x={-400} y={1250} width={1880} height={1070} fill="#131C33" />
      <rect x={-400} y={1300} width={1880} height={250} fill="#1C2742" />
      {Array.from({length: 6}).map((_, i) => (
        <rect key={i} x={-240 + i * 300} y={1418} width={130} height={12} fill="#C9A227" opacity={0.3} />
      ))}
      {/* bus jauh mendekat */}
      <g opacity={0.25 + approach * 0.75}>
        <rect x={700 - busW / 2} y={busY - busH} width={busW} height={busH} rx={busW * 0.08} fill="#0D1322" />
        <polygon points={`${700 - spread},${busY - 12} ${700 - spread - 130 - approach * 260},${busY + 190} ${700 - spread + 60},${busY + 190}`} fill="#FFE9A8" opacity={0.13 + approach * 0.10} />
        <polygon points={`${700 + spread},${busY - 12} ${700 + spread - 60},${busY + 190} ${700 + spread + 130 + approach * 260},${busY + 190}`} fill="#FFE9A8" opacity={0.13 + approach * 0.10} />
        <circle cx={700 - spread} cy={busY - 12} r={lightR} fill="#FFE9A8" />
        <circle cx={700 + spread} cy={busY - 12} r={lightR} fill="#FFE9A8" />
      </g>
      {/* rambu halte + Jimmy menunggu */}
      <rect x={238} y={1150} width={10} height={330} fill="#0D1322" />
      <rect x={182} y={1062} width={122} height={96} rx={12} fill="#2A3A5C" stroke="#0D1322" strokeWidth={5} />
      <text x={243} y={1104} textAnchor="middle" fontFamily="Pop" fontWeight={600} fontSize={30} fill="#E8E4D8">BUS</text>
      <text x={243} y={1138} textAnchor="middle" fontFamily="Pop" fontWeight={600} fontSize={30} fill="#E8E4D8">STOP</text>
      <Stick x={330} y={1495} h={305} color="#E8E4D8" accent="#C8372D" shirt="#F2B33D" accessory="cap" face="solemn" bob={Math.sin(f * 0.1) * 1.8} />
      <GrassTufts y={1860} col="#0D1322" seed="s9g" n={14} sway={f} />
    </svg>
  );
};
