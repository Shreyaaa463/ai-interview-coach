from faster_whisper import WhisperModel
import os
import subprocess
import tempfile
import shutil

model = WhisperModel("base", device="cpu", compute_type="int8")


def find_ffmpeg():
    ffmpeg_path = shutil.which("ffmpeg")
    if ffmpeg_path:
        print(f"✅ Found ffmpeg at: {ffmpeg_path}")
        return ffmpeg_path

    common_paths = [
        r"C:\ProgramData\chocolatey\bin\ffmpeg.EXE",
        r"C:\ffmpeg\bin\ffmpeg.exe",
        r"C:\Program Files\ffmpeg\bin\ffmpeg.exe",
        r"C:\Program Files (x86)\ffmpeg\bin\ffmpeg.exe",
        os.path.expanduser(r"~\ffmpeg\bin\ffmpeg.exe"),
        r"C:\tools\ffmpeg\bin\ffmpeg.exe",
    ]

    for path in common_paths:
        if os.path.isfile(path):
            print(f"✅ Found ffmpeg at: {path}")
            return path

    print("❌ ffmpeg NOT found.")
    return None


FFMPEG_PATH = find_ffmpeg()


def extract_audio_with_ffmpeg(video_path):
    """
    Extract audio from video with normalization boost.
    Uses loudnorm + volume filter to fix quiet microphone input.
    """
    if not FFMPEG_PATH:
        print("⚠️ ffmpeg not found, using video path directly")
        return video_path

    try:
        temp_audio = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
        temp_audio_path = temp_audio.name
        temp_audio.close()

        command = [
            FFMPEG_PATH,
            "-y",
            "-i", video_path,
            "-vn",
            "-acodec", "pcm_s16le",
            "-ar", "16000",
            "-ac", "1",
            # Normalize + boost quiet audio before sending to Whisper
            "-af", "loudnorm=I=-14:LRA=11:TP=-1.5,volume=3.0",
            temp_audio_path
        ]

        print(f"🎵 Extracting + normalizing audio from: {video_path}")
        result = subprocess.run(command, capture_output=True, text=True, timeout=120)

        if os.path.exists(temp_audio_path) and os.path.getsize(temp_audio_path) > 1000:
            size_kb = os.path.getsize(temp_audio_path) / 1024
            print(f"✅ Audio extracted & normalized: {size_kb:.1f} KB")
            return temp_audio_path
        else:
            print(f"⚠️ Extraction may have failed:\n{result.stderr[-300:]}")
            if os.path.exists(temp_audio_path):
                os.remove(temp_audio_path)
            return video_path

    except subprocess.TimeoutExpired:
        print("❌ ffmpeg timed out")
        return video_path
    except Exception as e:
        print(f"❌ Audio extraction error: {e}")
        return video_path


def transcribe_audio(video_path):
    """
    Transcribe audio from video file using faster-whisper.
    VAD is disabled — was filtering out quiet speech entirely.
    Audio is pre-normalized to fix low mic volume.
    """
    try:
        print(f"\n{'='*50}")
        print(f"📝 Transcribing: {video_path}")
        print(f"{'='*50}")

        if not os.path.exists(video_path):
            return {"error": "Video file not found", "full_text": "", "words": []}

        file_size = os.path.getsize(video_path)
        print(f"📦 File size: {file_size / 1024:.1f} KB")

        if file_size < 1000:
            return {"error": "Video file is too small or corrupted", "full_text": "", "words": []}

        # Extract and normalize audio
        audio_path = extract_audio_with_ffmpeg(video_path)

        print("🎤 Running Whisper (VAD disabled, using normalized audio)...")
        segments, info = model.transcribe(
            audio_path,
            language="en",
            task="transcribe",
            beam_size=5,
            best_of=5,
            patience=1,
            length_penalty=1,
            temperature=[0.0, 0.2, 0.4, 0.6, 0.8, 1.0],
            compression_ratio_threshold=2.4,
            log_prob_threshold=-1.0,
            no_speech_threshold=0.6,
            condition_on_previous_text=True,
            initial_prompt="This is a job interview practice session. The candidate is answering interview questions.",
            word_timestamps=True,
            prepend_punctuations="\"'¿([{-",
            append_punctuations="\"'.。,，!！?？:：\")]}、",
            # ✅ VAD disabled — it was incorrectly filtering out real speech
            vad_filter=False,
        )

        all_segments = list(segments)
        print(f"📊 Segments: {len(all_segments)} | Language: {info.language} (p={info.language_probability:.2f})")

        if not all_segments:
            return {
                "error": "No speech detected. Please check your microphone volume in Windows Settings → Sound → Input.",
                "full_text": "",
                "words": []
            }

        full_text = ""
        words = []

        for i, segment in enumerate(all_segments):
            seg_text = segment.text.strip()
            if not seg_text:
                continue
            full_text += seg_text + " "
            print(f"  [{i+1}] ({segment.start:.1f}s–{segment.end:.1f}s): {seg_text}")

            if hasattr(segment, "words") and segment.words:
                for word in segment.words:
                    words.append({
                        "text": word.word.strip(),
                        "start": word.start,
                        "end": word.end,
                        "confidence": round(getattr(word, "probability", 1.0), 3)
                    })

        full_text = full_text.strip()

        # Cleanup temp audio
        if audio_path != video_path and os.path.exists(audio_path):
            try:
                os.remove(audio_path)
            except Exception:
                pass

        print(f"\n✅ Transcript ({len(words)} words): {full_text[:200]}")

        if not full_text or len(full_text) < 3:
            return {
                "error": "Transcription was empty. Speak louder and make sure your mic volume is above 80% in Windows Settings.",
                "full_text": full_text,
                "words": words
            }

        return {
            "full_text": full_text,
            "words": words,
            "language": info.language,
            "confidence": round(info.language_probability, 3)
        }

    except Exception as e:
        print(f"❌ Transcription error: {e}")
        import traceback
        traceback.print_exc()
        return {"error": str(e), "full_text": "", "words": []}


def analyze_filler_words(words):
    """
    Count filler words and calculate speech stats.
    """
    if not words:
        return {
            "filler_words": {},
            "total_fillers": 0,
            "total_words": 0,
            "words_per_minute": 0,
            "pauses": [],
            "filler_percentage": 0
        }

    FILLER_WORDS = {
        "um", "uh", "like", "you know", "actually",
        "basically", "literally", "so", "right", "okay",
        "well", "i mean", "kind of", "sort of", "hmm",
        "err", "ah", "uhh", "umm"
    }

    filler_counts = {}
    total_fillers = 0

    for word_obj in words:
        word = word_obj["text"].lower().strip(".,!?;:'\"")
        if word in FILLER_WORDS:
            filler_counts[word] = filler_counts.get(word, 0) + 1
            total_fillers += 1

    if len(words) > 1:
        duration_seconds = words[-1]["end"] - words[0]["start"]
        wpm = (len(words) / duration_seconds) * 60 if duration_seconds > 0 else 0
    else:
        wpm = 0

    pauses = []
    if len(words) > 1:
        for i in range(1, len(words)):
            gap = words[i]["start"] - words[i - 1]["end"]
            if gap > 1.5:
                pauses.append({
                    "timestamp": round(words[i]["start"], 2),
                    "duration": round(gap, 2)
                })

    return {
        "filler_words": filler_counts,
        "total_fillers": total_fillers,
        "total_words": len(words),
        "words_per_minute": round(wpm, 1),
        "pauses": pauses,
        "filler_percentage": round((total_fillers / len(words) * 100), 1) if words else 0
    }