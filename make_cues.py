# make_cues.py — SATU-SATUNYA sumber timing. Membaca durasi VO (sudah pitch-shift)
# dari vo/segN.wav, menyusun segmen, shot, event, ambience, SFX, caption -> src/cues.json.
import json, subprocess

FPS = 30
GAP = 0.42          # jeda antar segmen — shot sebelumnya HOLD selama jeda (anti-blip)
HEAD = 0.25         # ambience sebelum VO pertama
TAIL = 2.2          # tahan end-card setelah VO terakhir

TEXTS = [
    "In this town, the school bus drops off one extra kid every Friday.",
    "Nobody knows who he is.",
    "He gets off at the last stop, where no houses are, and walks into the cornfield.",
    "The driver counted wrong once.",
    "Twenty-three kids got on that morning. Twenty-four got off.",
    "So last Friday, I followed him.",
    "He walked past the last fence, to a small wooden door standing alone in the field.",
    "No building. Just a door.",
    "He knocked three times.",
    "Something knocked back. Twice.",
    "Then he turned around, looked straight at me, and said:",
    "You're early. Your Friday is next week.",
    "The bus comes in ten minutes.",
    "Should I get on it?",
]

def dur(path):
    out = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries',
                                   'format=duration', '-of', 'csv=p=0', path])
    return float(out.decode().strip())

segs = []
t = HEAD
for i, text in enumerate(TEXTS, start=1):
    d = dur(f'vo/seg{i}.wav')
    segs.append(dict(i=i, start=round(t, 3), dur=round(d, 3), text=text))
    t += d + GAP
total = t - GAP + TAIL

S = {s['i']: s for s in segs}
# shot -> segmen; shot berjalan sampai segmen pertama shot berikutnya (hold melewati gap)
SHOT_SEGS = {1: [1], 2: [2], 3: [3], 4: [4, 5], 5: [6], 6: [7, 8],
             7: [9, 10], 8: [11, 12], 9: [13, 14]}
shots = []
ids = sorted(SHOT_SEGS)
for k, sid in enumerate(ids):
    first = S[SHOT_SEGS[sid][0]]
    start = 0.0 if sid == 1 else first['start']
    end = total if sid == ids[-1] else S[SHOT_SEGS[ids[k + 1]][0]]['start']
    shots.append(dict(id=sid, start=round(start, 3), end=round(end, 3),
                      segs=SHOT_SEGS[sid]))
SH = {s['id']: s for s in shots}

# ---- event visual (detik absolut) ----
# Shot 4 (hitung): naik pagi (ON 1..23) lalu turun sore (OFF 1..24)
board0 = S[5]['start'] + 0.25                    # hitungan ON mulai
board1 = S[5]['start'] + S[5]['dur'] * 0.52      # ON selesai di 23
off0 = S[5]['start'] + S[5]['dur'] * 0.58        # hitungan OFF mulai
off1 = S[5]['start'] + S[5]['dur'] * 0.97        # OFF selesai di 24 (sosok hitam terakhir)
# Shot 3: pintu bus terbuka + Extra Kid turun & jalan
door_open = S[3]['start'] + 0.9
walk3_0 = door_open + 0.55
walk3_1 = S[3]['start'] + S[3]['dur'] - 0.4
# Shot 5: Jimmy mengikuti lewat ladang jagung (jalan sepanjang seg6)
walk5_0 = S[6]['start'] + 0.3
walk5_1 = S[6]['start'] + S[6]['dur'] - 0.2
# Shot 6: Extra Kid jalan ke pintu (seg7), berhenti di seg8
walk6_0 = S[7]['start'] + 0.4
walk6_1 = S[7]['start'] + S[7]['dur'] - 0.3
# Shot 7: ketukan
knock1 = S[9]['start'] + 0.55
knock2 = S[9]['start'] + 1.15
knock3 = S[9]['start'] + 1.75
back1 = S[10]['start'] + 0.75
back2 = S[10]['start'] + 1.55
# Shot 8: berbalik ke kamera + baris pamungkas
turn_at = S[11]['start'] + S[11]['dur'] * 0.5
line_at = S[12]['start']
# Shot 9: lampu bus mendekat + end card
lights_at = S[13]['start'] + 0.2
endcard_at = S[14]['start'] + S[14]['dur'] + 0.15

ev = dict(
    title=0.0,
    door_open=round(door_open, 3), walk3=[round(walk3_0, 3), round(walk3_1, 3)],
    board=[round(board0, 3), round(board1, 3)], off=[round(off0, 3), round(off1, 3)],
    walk5=[round(walk5_0, 3), round(walk5_1, 3)], walk6=[round(walk6_0, 3), round(walk6_1, 3)],
    knocks=[round(knock1, 3), round(knock2, 3), round(knock3, 3)],
    backs=[round(back1, 3), round(back2, 3)],
    turn_at=round(turn_at, 3), line_at=round(line_at, 3),
    lights_at=round(lights_at, 3), endcard_at=round(endcard_at, 3),
    black_at=round(total - 0.55, 3),
)

# ---- ambience kontinu per rentang ----
amb = [
    dict(t0=0.0, t1=round(SH[3]['end'], 3), type='engine', gain=0.16),          # bus hidup shot 1-3
    dict(t0=round(SH[4]['start'], 3), t1=round(SH[4]['end'], 3), type='engine', gain=0.13),
    dict(t0=round(SH[5]['start'], 3), t1=round(SH[8]['end'], 3), type='wind', gain=0.12),  # ladang shot 5-8
    dict(t0=round(SH[9]['start'], 3), t1=round(total, 3), type='wind', gain=0.07),
    dict(t0=round(lights_at, 3), t1=round(total, 3), type='engine_far', gain=0.10),
]

sfx = []
def add(tt, ty, **kw): sfx.append(dict(t=round(tt, 3), type=ty, **kw))
# pintu bus: desis di shot 3 + shot 4 (buka pagi & sore)
add(door_open, 'hiss', gain=0.7)
add(board0 - 0.35, 'hiss', gain=0.5)
add(off0 - 0.3, 'hiss', gain=0.5)
# langkah kaki: pola 0.34s selama rentang jalan
def steps(a, b, gain, pan=0.0):
    x = a; k = 0
    while x < b:
        add(x, 'step', gain=gain * (0.85 if k % 2 else 1.0), pan=pan + (0.12 if k % 2 else -0.12)); x += 0.34; k += 1
steps(walk3_0, walk3_1, 0.34)
steps(walk5_0, walk5_1, 0.30, -0.2)
steps(walk6_0, walk6_1, 0.32)
# tally scratch selama hitungan (burst per angka, diringkas: tick tiap 0.16s)
x = board0
while x < board1: add(x, 'tally', gain=0.30); x += 0.16
x = off0
while x < off1: add(x, 'tally', gain=0.30); x += 0.16
add(off1, 'sting', gain=0.5)                        # angka 24: double-take Gus
# ketukan kayu + balasan berongga
for kk in (knock1, knock2, knock3): add(kk, 'knock', gain=0.85)
for bb in (back1, back2): add(bb, 'knockback', gain=0.9)
add(back1, 'sting', gain=0.65)                      # hollow sting saat kursi/pintu kosong terlihat
add(turn_at, 'sting', gain=0.55)                    # dia berbalik
add(line_at + 0.1, 'tick', gain=0.4)
add(endcard_at, 'bell', f=880, gain=0.35)
add(ev['black_at'], 'thud', gain=0.5)
# whoosh lembut di tiap batas shot
for sh in shots[1:]:
    add(sh['start'] - 0.16, 'whoosh', d=0.32, gain=0.30)

# caption chunks: 2-3 kata per chunk, rata sepanjang segmen (seg1 = judul besar, tetap dibuat utk fallback)
chunks = []
for s in segs:
    words = s['text'].replace('...', ' …').split()
    groups, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) == 3:
            groups.append(' '.join(cur)); cur = []
    if cur: groups.append(' '.join(cur))
    step = s['dur'] / max(1, len(groups))
    for gi, gtxt in enumerate(groups):
        chunks.append(dict(seg=s['i'], t0=round(s['start'] + gi * step, 3),
                           t1=round(s['start'] + (gi + 1) * step, 3), text=gtxt))

music = dict(bpm=56, bars=['Dm', 'Bb', 'Dm', 'A', 'Dm', 'Bb', 'Dm', 'A'],
             breaks=[], build=None, final=round(total - 1.4, 3),
             arp_from=0.0, hat_from=10 ** 9, clap_from=10 ** 9)

cues = dict(dur=round(total, 3), fps=FPS, segs=segs, shots=shots, ev=ev, amb=amb,
            sfx=sfx, chunks=chunks, music=music)
json.dump(cues, open('src/cues.json', 'w'), indent=1)
print(f"cues ok: dur={total:.2f}s shots={[(s['id'], s['start'], s['end']) for s in shots]}")
