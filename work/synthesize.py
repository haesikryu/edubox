"""Render the Korean EduBox scripts with Supertonic 3 and FFmpeg."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/narration'
SCRIPTS = ROOT / 'work/narration.json'


def manifest(scripts):
    paths = {}
    for course, lessons in scripts.items():
        paths[course] = []
        for number, steps in enumerate(lessons, 1):
            paths[course].append([
                f"{course}/{number:02}-{step}-{hashlib.sha256(text.encode()).hexdigest()[:10]}.mp3"
                for step, text in enumerate(steps)
            ])
    return paths


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('model_dir', type=Path, nargs='?')
    parser.add_argument('--manifest-only', action='store_true')
    parser.add_argument('--course', help='Only render this course')
    parser.add_argument('--shards', type=int, default=1)
    parser.add_argument('--shard', type=int, default=0)
    args = parser.parse_args()
    scripts = json.loads(SCRIPTS.read_text())
    paths = manifest(scripts)
    if not 0 <= args.shard < args.shards:
        parser.error('invalid shard index')
    if args.course and args.course not in scripts:
        parser.error('unknown course')
    if args.shard == 0:
        (ROOT / 'src/data/narration.json').write_text(json.dumps(paths, indent=2) + '\n')
    if args.manifest_only:
        return
    if not args.model_dir:
        parser.error('model_dir is required for synthesis')

    import numpy as np
    from supertonic import TTS
    engine = TTS(model='supertonic-3', model_dir=args.model_dir, auto_download=False,
                 intra_op_num_threads=2, inter_op_num_threads=1)
    voice = engine.get_voice_style('F1')
    for rows in scripts.values():
        for row in rows:
            for text in row:
                valid, unsupported = engine.model.text_processor.validate_text(text)
                if not valid:
                    raise ValueError(f'Unsupported characters {unsupported} in {text!r}')

    for course, lessons in scripts.items():
        if args.course and args.course != course:
            continue
        folder = OUT / course
        folder.mkdir(parents=True, exist_ok=True)
        for number, steps in enumerate(lessons, 1):
            if (number - 1) % args.shards != args.shard:
                continue
            for step, text in enumerate(steps):
                target = OUT / paths[course][number - 1][step]
                if target.exists():
                    continue
                np.random.seed(int(hashlib.sha256(text.encode()).hexdigest()[:8], 16))
                wav, _ = engine.synthesize(text, voice_style=voice, lang='ko', speed=1.05,
                                           total_steps=5, max_chunk_length=105)
                samples = wav.astype('<f4').ravel()
                peak = np.abs(samples).max()
                if not np.isfinite(peak) or peak < 0.01:
                    raise ValueError(f'Invalid audio for {target}')
                temp = ROOT / 'work' / f'{course}-{target.stem}.tmp.mp3'
                subprocess.run([
                    'ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar',
                    str(engine.sample_rate), '-ac', '1', '-i', '-', '-ar', '24000',
                    '-c:a', 'libmp3lame', '-b:a', '64k', str(temp)
                ], input=(samples * (0.86 / peak)).tobytes(), check=True)
                temp.replace(target)
            print(course, number, flush=True)


if __name__ == '__main__':
    main()
