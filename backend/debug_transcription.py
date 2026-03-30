"""
Run this from your backend folder:
    python debug_transcription.py

It will tell you exactly where the pipeline is breaking.
"""

import os
import sys
import shutil
import subprocess
import tempfile

print("\n" + "="*60)
print("🔍 TRANSCRIPTION DEBUG TOOL")
print("="*60)

# ── 1. Check ffmpeg ──────────────────────────────────────────
print("\n[1] Checking ffmpeg...")
ffmpeg = shutil.which("ffmpeg")
if ffmpeg:
    print(f"  ✅ ffmpeg found: {ffmpeg}")
else:
    print("  ❌ ffmpeg NOT in PATH")
    # Try common locations
    candidates = [
        r"C:\ffmpeg\bin\ffmpeg.exe",
        r"C:\Program Files\ffmpeg\bin\ffmpeg.exe",
    ]
    for c in candidates:
        if os.path.isfile(c):
            ffmpeg = c
            print(f"  ✅ Found at: {ffmpeg}")
            break
    if not ffmpeg:
        print("  ❌ ffmpeg not found anywhere. Fix PATH first.")
        sys.exit(1)

# ── 2. Check faster-whisper ──────────────────────────────────
print("\n[2] Checking faster-whisper...")
try:
    from faster_whisper import WhisperModel
    print("  ✅ faster-whisper imported OK")
except ImportError as e:
    print(f"  ❌ Import failed: {e}")
    sys.exit(1)

# ── 3. Find the most recent uploaded video ───────────────────
print("\n[3] Looking for recent video files...")

# Common upload dirs — adjust if yours is different
search_dirs = [
    "uploads",
    "backend/uploads",
    os.path.join(os.path.dirname(__file__), "uploads"),
]

video_file = None
for d in search_dirs:
    if os.path.isdir(d):
        files = [
            os.path.join(d, f) for f in os.listdir(d)
            if f.endswith(('.webm', '.mp4', '.wav', '.mkv'))
        ]
        if files:
            video_file = max(files, key=os.path.getmtime)
            print(f"  ✅ Found: {video_file} ({os.path.getsize(video_file)/1024:.1f} KB)")
            break

if not video_file:
    print("  ⚠️  No video file found in uploads/")
    print("     → Record something first, then re-run this script")
    print("     OR set VIDEO_PATH manually below and re-run:")
    print('        video_file = r"C:\\path\\to\\your\\file.webm"')
    # Uncomment and set path manually if needed:
    # video_file = r"C:\your\path\here.webm"
    sys.exit(0)

# ── 4. Check file has audio ──────────────────────────────────
print("\n[4] Checking if video has an audio stream...")
probe = subprocess.run(
    [ffmpeg, "-i", video_file],
    capture_output=True, text=True
)
combined = probe.stdout + probe.stderr
if "Audio" in combined:
    # Extract audio line
    for line in combined.splitlines():
        if "Audio" in line:
            print(f"  ✅ Audio stream: {line.strip()}")
else:
    print("  ❌ NO AUDIO STREAM FOUND IN VIDEO FILE!")
    print("     This is your problem — the browser recorded video-only.")
    print("     Fix: Update VideoRecorder.jsx (see instructions below)")
    print("""
─────────────────────────────────────────────────────────
FIX: In VideoRecorder.jsx, change MediaRecorder options to:

  const mediaRecorder = new MediaRecorder(stream, {
    mimeType: 'video/webm;codecs=vp8,opus',   // opus = audio codec
  });

AND make sure you're capturing BOTH audio and video:

  const stream = await navigator.mediaDevices.getUserMedia({
    video: true,
    audio: true,    // ← this MUST be true
  });
─────────────────────────────────────────────────────────
""")
    sys.exit(0)

# ── 5. Extract audio ─────────────────────────────────────────
print("\n[5] Extracting audio with ffmpeg...")
tmp_wav = tempfile.mktemp(suffix=".wav")
result = subprocess.run(
    [ffmpeg, "-y", "-i", video_file,
     "-vn", "-acodec", "pcm_s16le", "-ar", "16000", "-ac", "1",
     tmp_wav],
    capture_output=True, text=True
)
if os.path.exists(tmp_wav) and os.path.getsize(tmp_wav) > 1000:
    print(f"  ✅ WAV extracted: {os.path.getsize(tmp_wav)/1024:.1f} KB")
else:
    print(f"  ❌ WAV extraction failed!")
    print(f"  ffmpeg stderr:\n{result.stderr[-800:]}")
    sys.exit(1)

# ── 6. Run Whisper ───────────────────────────────────────────
print("\n[6] Running Whisper on extracted audio...")
print("  (loading model — may take 10-20 seconds first time)")
model = WhisperModel("base", device="cpu", compute_type="int8")

segments, info = model.transcribe(
    tmp_wav,
    language="en",
    vad_filter=True,
    vad_parameters=dict(
        threshold=0.3,
        min_speech_duration_ms=100,
        min_silence_duration_ms=500,
        speech_pad_ms=400,
        max_speech_duration_s=float("inf"),
    ),
    word_timestamps=True,
)

all_segs = list(segments)
print(f"  Language detected: {info.language} (p={info.language_probability:.2f})")
print(f"  Segments found: {len(all_segs)}")

if not all_segs:
    print("\n  ❌ Whisper found NO speech.")
    print("  Possible causes:")
    print("    a) Microphone wasn't capturing audio properly")
    print("    b) VAD threshold too high (try threshold=0.1 below)")
    print("    c) Audio is too quiet — check mic volume in Windows settings")

    # Try again with very permissive settings
    print("\n  🔄 Retrying with VAD disabled entirely...")
    segments2, _ = model.transcribe(tmp_wav, language="en", vad_filter=False, word_timestamps=True)
    all_segs2 = list(segments2)
    if all_segs2:
        text = " ".join(s.text.strip() for s in all_segs2)
        print(f"  ✅ Got result with VAD OFF: {text[:200]}")
        print("\n  👉 FIX: Set vad_filter=False in transcription.py")
    else:
        print("  ❌ Still nothing — audio file is likely silent")
        print("     Check Windows mic permissions and mic volume (should be >50%)")
else:
    full_text = " ".join(s.text.strip() for s in all_segs)
    print(f"\n  ✅ TRANSCRIPT: {full_text[:300]}")

# Cleanup
os.remove(tmp_wav)

print("\n" + "="*60)
print("🏁 Debug complete.")
print("="*60 + "\n")