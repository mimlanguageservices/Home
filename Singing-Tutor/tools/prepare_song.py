"""
prepare_song.py - turn an MP3 into a Singing Tutor song pack.

Usage (from the Singing-Tutor folder):
    tools\\.venv\\Scripts\\python.exe tools\\prepare_song.py "C:\\path\\to\\song.mp3" --title "San Luis" --artist "Gregory Alan Isakov"

What it does:
  1. Splits the song into vocals + instrumental with Demucs (AI source separation).
  2. Tracks the pitch of the isolated vocal with pYIN (librosa).
  3. Turns the pitch curve into notes (the bars you sing along to).
  4. Writes songs/<slug>.singpack  - ONE file containing the melody data and both
     audio tracks (original + instrumental). Load it in the app on PC or iPad.
  5. Updates songs/library.json so the PC version lists it automatically.
"""
import argparse, base64, glob, json, os, re, shutil, subprocess, sys, tempfile

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SONGS = os.path.join(ROOT, "songs")


def find_ffmpeg():
    if shutil.which("ffmpeg"):
        return
    hits = glob.glob(os.path.expandvars(
        r"%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg*\*\bin\ffmpeg.exe"))
    if not hits:
        sys.exit("ffmpeg not found. Install it with: winget install Gyan.FFmpeg")
    os.environ["PATH"] = os.path.dirname(hits[0]) + os.pathsep + os.environ["PATH"]


def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or "song"


def separate(src, workdir, slug):
    """Demucs split, cached in songs/_stems/<slug>/ so re-running (e.g. to fix lyrics) is quick."""
    cache = os.path.join(SONGS, "_stems", slug)
    voc, inst = os.path.join(cache, "vocals.mp3"), os.path.join(cache, "no_vocals.mp3")
    if os.path.exists(voc) and os.path.exists(inst):
        print("[1/5] Using saved vocal/instrumental split.")
        return voc, inst
    print("[1/5] Separating vocals from music (Demucs) - this takes a few minutes on CPU...")
    subprocess.run([sys.executable, "-m", "demucs", "--two-stems=vocals", "-n", "htdemucs",
                    "--mp3", "--mp3-bitrate", "192", "-o", workdir, src], check=True)
    stem_dir = glob.glob(os.path.join(workdir, "htdemucs", "*"))[0]
    os.makedirs(cache, exist_ok=True)
    shutil.copy(os.path.join(stem_dir, "vocals.mp3"), voc)
    shutil.copy(os.path.join(stem_dir, "no_vocals.mp3"), inst)
    return voc, inst


WORD_RE = re.compile(r"[^a-z0-9']+")


def norm(w):
    return WORD_RE.sub("", w.lower().replace("’", "'"))


def transcribe(vocals_path, model_name, hint_text):
    from faster_whisper import WhisperModel
    print(f"[4/5] Finding when each word is sung (Whisper '{model_name}', first run downloads the model)...")
    import librosa
    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    audio, _ = librosa.load(vocals_path, sr=16000, mono=True)   # Whisper wants 16 kHz mono
    segs, _ = model.transcribe(audio.astype(np.float32), language="en", word_timestamps=True, beam_size=5,
                               vad_filter=True, vad_parameters={"min_silence_duration_ms": 700},
                               initial_prompt=(hint_text[:800] if hint_text else None),
                               condition_on_previous_text=False, temperature=0.0)   # same result every run
    words, lines = [], []
    for s in segs:
        ws = [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for w in (s.words or []) if w.word.strip()]
        words += ws
        if ws:
            lines.append(ws)
    return words, lines


def place_in_voice(n_words, left, right, voiced, hop):
    """Spread n words over the moments the singer is actually singing between left and right."""
    seg = [t for t in voiced if left + 0.05 < t < right - 0.05]
    if len(seg) * hop < 0.25 * n_words:
        return None
    out = []
    for k in range(n_words):
        a = seg[int(k * len(seg) / n_words)]
        b = seg[max(int((k + 1) * len(seg) / n_words) - 1, int(k * len(seg) / n_words))] + hop
        out.append([round(a, 2), round(b, 2)])
    return out


TIME_RE = re.compile(r"^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*(.*)$")
SPOKEN_RE = re.compile(r"^\d+ (?:hours?|minutes?|seconds?)(?:, \d+ (?:minutes?|seconds?))*\s*")


def to_sec(ts):
    s = 0
    for part in ts.split(":"):
        s = s * 60 + int(part)
    return s


def parse_lyrics(text):
    """Lyrics as chunks: [(start_seconds or None, [line, ...]), ...].
    A line may start with a time ("0:26 words" or "[0:26] words"); lines without a time
    belong to the chunk above. Also reads YouTube's transcript copy-paste, where the time is
    glued to a spoken form ("0:2626 secondswords...")."""
    chunks = []
    for raw in text.splitlines():
        line = raw.strip()
        if not line or re.match(r"^\[[^\]]*[a-zA-Z][^\]]*\]$", line):   # blank / [Chorus] tags
            continue
        m = TIME_RE.match(line)
        if m:
            rest = SPOKEN_RE.sub("", m.group(2)).strip()
            chunks.append((to_sec(m.group(1)), [rest] if rest else []))
        elif chunks:
            chunks[-1][1].append(line)
        else:
            chunks.append((None, [line]))
    return [(t, ls) for t, ls in chunks if ls]


def align_lyrics(text, heard, voiced=(), hop=0.02, song_end=None):
    """Timed chunks (e.g. from a YouTube transcript) become anchors; words inside each
    chunk get Whisper's word timings. Without times, the whole song is one chunk."""
    chunks = parse_lyrics(text)
    timed = [c for c in chunks if c[0] is not None]
    if not timed:
        lines = [l for _, ls in chunks for l in ls]
        return align(lines, heard, voiced, hop, 0, song_end)
    # untimed lines before the first time join the first timed chunk
    merged = []
    for t, ls in chunks:
        if t is None and merged:
            merged[-1][1].extend(ls)
        elif t is None:
            merged.append([timed[0][0], list(ls)])
        else:
            if merged and merged[-1][0] == t:
                merged[-1][1].extend(ls)
            else:
                merged.append([t, list(ls)])
    out, matched, total = [], 0, 0
    for k, (t, ls) in enumerate(merged):
        t_end = merged[k + 1][0] if k + 1 < len(merged) else (song_end or t + 30)
        win = [h for h in heard if t - 0.7 <= h["s"] < t_end]
        lines, m, n = align(ls, win, voiced, hop, max(0, t - 0.3), t_end, quiet=True)
        out += lines; matched += m; total += n
    print(f"      {len(merged)} timed sections; matched {matched}/{total} of your lyric words to the recording")
    return out


def align(lines, heard, voiced=(), hop=0.02, t_start=0, t_end=None, quiet=False):
    """Give the user's lyric lines the timings of the words Whisper heard, within [t_start, t_end]."""
    import difflib
    mine = [(li, w) for li, l in enumerate(lines) for w in l.split()]
    a = [norm(w) for _, w in mine]
    b = [norm(h["w"]) for h in heard]
    times = [None] * len(mine)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            h = heard[blk.b + k]
            times[blk.a + k] = [h["s"], h["e"]]
    matched = sum(t is not None for t in times)
    # fill unmatched words by spreading them between the matched neighbours
    i = 0
    while i < len(times):
        if times[i] is not None:
            i += 1; continue
        j = i
        while j < len(times) and times[j] is None:
            j += 1
        left = times[i - 1][1] if i > 0 else (max(t_start, times[j][0] - 8) if j < len(times) else t_start)
        right = times[j][0] if j < len(times) else (t_end or left + 8)
        # keep guessed words close to the words they belong with
        span = 0.75 * (j - i) + 1.0
        if j < len(times) and mine[j][0] == mine[j - 1][0]:          # run ends inside a line: hug the next word
            wl, wr = max(left, right - span), right
        else:                                                        # hug the previous word / where singing resumes
            start = next((t for t in voiced if t > left), left)
            wl, wr = left, min(right, start + span)
        placed = place_in_voice(j - i, wl, wr, voiced, hop)
        if placed:
            times[i:j] = placed
            i = j
            continue
        step = max(0.05, min(0.4, (right - left) / (j - i)))
        start = right - step * (j - i) if j < len(times) else left   # hug the next matched word
        for k in range(i, j):
            times[k] = [round(start + step * (k - i), 2), round(start + step * (k - i + 1), 2)]
        i = j
    out = []
    for li, l in enumerate(lines):
        ws = [{"w": w, "s": times[k][0], "e": times[k][1]} for k, (lj, w) in enumerate(mine) if lj == li]
        if ws:
            out.append(ws)
    if quiet:
        return out, matched, len(mine)
    print(f"      matched {matched}/{len(mine)} of your lyric words to the recording")
    return out


def split_heard_lines(lines, max_words=9):
    """Whisper segments can be long: break them at pauses / every ~9 words."""
    out = []
    for ws in lines:
        cur = []
        for w in ws:
            if cur and (w["s"] - cur[-1]["e"] > 0.6 or len(cur) >= max_words):
                out.append(cur); cur = []
            cur.append(w)
        if cur:
            out.append(cur)
    return out


def track_pitch(vocals_path, hop_s=0.02):
    import librosa
    print("[2/5] Tracking the singer's pitch (pYIN)...")
    sr = 22050
    y, _ = librosa.load(vocals_path, sr=sr, mono=True)
    hop = int(sr * hop_s)
    f0, voiced, prob = librosa.pyin(y, fmin=librosa.note_to_hz("C2"), fmax=librosa.note_to_hz("C6"),
                                    sr=sr, frame_length=2048, hop_length=hop)
    # ignore quiet frames (demucs leaves faint bleed)
    rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=hop)[0][: len(f0)]
    loud = rms > max(0.01, np.percentile(rms, 30) * 0.8)
    midi = np.where(voiced & (prob > 0.3) & loud, librosa.hz_to_midi(f0), np.nan)
    # light median smoothing over voiced runs
    out = midi.copy()
    for i in range(len(midi)):
        w = midi[max(0, i - 2): i + 3]
        w = w[~np.isnan(w)]
        if not np.isnan(midi[i]) and len(w):
            out[i] = np.median(w)
    return out, hop / sr, len(y) / sr


def to_notes(midi, hop_s, min_len=0.12, tol=0.6):
    """Group the pitch curve into sustained notes."""
    print("[3/5] Building notes...")
    notes, start, vals = [], None, []

    def close(end_i):
        if start is not None and (end_i - start) * hop_s >= min_len:
            notes.append({"s": round(start * hop_s, 3), "e": round(end_i * hop_s, 3),
                          "m": int(round(float(np.median(vals))))})

    for i, m in enumerate(midi):
        if np.isnan(m):
            close(i); start, vals = None, []
            continue
        if start is None:
            start, vals = i, [m]
        elif abs(m - np.median(vals)) > tol:
            close(i); start, vals = i, [m]
        else:
            vals.append(m)
    close(len(midi))
    # merge tiny gaps between equal notes
    merged = []
    for n in notes:
        if merged and merged[-1]["m"] == n["m"] and n["s"] - merged[-1]["e"] < 0.08:
            merged[-1]["e"] = n["e"]
        else:
            merged.append(n)
    return merged


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mp3")
    ap.add_argument("--title")
    ap.add_argument("--artist", default="")
    ap.add_argument("--lyrics", help="text file with the real lyrics (default: a .txt next to the mp3, if any)")
    ap.add_argument("--whisper", default="small.en", help="Whisper model: base.en, small.en, medium.en")
    a = ap.parse_args()
    if not a.lyrics:
        guess = os.path.splitext(a.mp3)[0] + ".txt"
        a.lyrics = guess if os.path.exists(guess) else None
    find_ffmpeg()

    title = a.title or os.path.splitext(os.path.basename(a.mp3))[0]
    slug = slugify(title)
    os.makedirs(SONGS, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, "input.mp3")
        shutil.copy(a.mp3, src)
        vocals, inst = separate(src, tmp, slug)
        midi, hop_s, duration = track_pitch(vocals)
        notes = to_notes(midi, hop_s)

        lyrics_text = open(a.lyrics, encoding="utf-8").read() if a.lyrics else ""
        hint = " ".join(l for _, ls in parse_lyrics(lyrics_text) for l in ls)   # words only, no timestamps
        heard, heard_lines = transcribe(vocals, a.whisper, hint)
        if lyrics_text:
            print(f"      using your lyrics from {os.path.basename(a.lyrics)}")
            voiced = [k * hop_s for k, m in enumerate(midi) if not np.isnan(m)]
            lyric_lines = align_lyrics(lyrics_text, heard, voiced, hop_s, duration)
        else:
            print("      no lyrics file given - using what Whisper heard (may contain mistakes)")
            lyric_lines = split_heard_lines(heard_lines)

        voiced = midi[~np.isnan(midi)]
        pack = {
            "format": "singpack-1",
            "title": title, "artist": a.artist, "slug": slug,
            "duration": round(duration, 2),
            "hop": hop_s,
            # pitch curve: MIDI numbers x10 as ints, -1 = silence (keeps the file small)
            "pitch": [(-1 if np.isnan(m) else int(round(m * 10))) for m in midi],
            "notes": notes,
            # lyrics: list of lines, each a list of {w, s, e} words with times in seconds
            "lyrics": lyric_lines,
            "lyrics_source": "user" if lyrics_text else "whisper",
            "lyrics_heard": heard,   # raw word timings, lets the app re-align pasted lyrics
            "range": {"low": int(np.percentile(voiced, 5)), "high": int(np.percentile(voiced, 95)),
                      "median": int(np.median(voiced))},
        }
        print("[5/5] Writing song pack...")
        with open(src, "rb") as f:
            pack["audio_original"] = "data:audio/mpeg;base64," + base64.b64encode(f.read()).decode()
        with open(inst, "rb") as f:
            pack["audio_instrumental"] = "data:audio/mpeg;base64," + base64.b64encode(f.read()).decode()

    out = os.path.join(SONGS, slug + ".singpack")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(pack, f, separators=(",", ":"))

    lib_path = os.path.join(SONGS, "library.json")
    lib = json.load(open(lib_path, encoding="utf-8")) if os.path.exists(lib_path) else []
    lib = [s for s in lib if s["slug"] != slug] + [{"slug": slug, "title": title, "artist": a.artist,
                                                  "file": slug + ".singpack"}]
    json.dump(lib, open(lib_path, "w", encoding="utf-8"), indent=2)

    r = pack["range"]
    import librosa
    print(f"\nDone: {out}")
    print(f"  {len(notes)} notes, singer's range {librosa.midi_to_note(r['low'])} - "
          f"{librosa.midi_to_note(r['high'])} (middle {librosa.midi_to_note(r['median'])})")


if __name__ == "__main__":
    main()
