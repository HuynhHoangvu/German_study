"""Render original Hören scripts to MP3 using a local Piper voice and FFmpeg."""

import argparse
import json
import subprocess
import tempfile
import wave
from pathlib import Path

from piper_tts import PiperVoice
from piper_tts.config import SynthesisConfig


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bank", type=Path, required=True)
    parser.add_argument("--model", type=Path, required=True)
    parser.add_argument("--output", type=Path, default=Path("public/goethe-audio"))
    parser.add_argument("--exam", action="append", default=[])
    args = parser.parse_args()
    bank = json.loads(args.bank.read_text(encoding="utf-8-sig"))
    voice = PiperVoice.load(args.model)
    with tempfile.TemporaryDirectory() as temp_directory:
        wav = Path(temp_directory) / "track.wav"
        for exam in bank["exams"]:
            if args.exam and exam["id"] not in args.exam:
                continue
            folder = args.output / exam["id"]
            folder.mkdir(parents=True, exist_ok=True)
            for part_index, part in enumerate(exam["hoeren"], start=1):
                for track_index, passage in enumerate(part["texts"], start=1):
                    target = folder / f"{part_index}-{track_index}.mp3"
                    with wave.open(str(wav), "wb") as output:
                        voice.synthesize_wav(passage, output, SynthesisConfig(length_scale=1.08))
                    subprocess.run(
                        ["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
                         "-i", str(wav), "-codec:a", "libmp3lame", "-b:a", "64k", str(target)],
                        check=True,
                    )
                    print(target, flush=True)


if __name__ == "__main__":
    main()
