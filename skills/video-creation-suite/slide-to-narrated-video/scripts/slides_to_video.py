#!/usr/bin/env python3
"""Biến danh sách slide (ảnh + lời thuyết minh JSON) thành video bài giảng 1080p dùng Edge-TTS + FFmpeg."""
import argparse
import asyncio
import json
import os
import shutil
import subprocess
import tempfile


async def tts_to_file(text: str, voice: str, out_mp3: str):
    import edge_tts
    comm = edge_tts.Communicate(text, voice=voice)
    await comm.save(out_mp3)


def make_lecture(spec_json: str, output_mp4: str, voice: str):
    slides = json.load(open(spec_json, encoding="utf-8"))
    tmp_dir = tempfile.mkdtemp(prefix="slides2vid_")
    clips = []
    try:
        for idx, item in enumerate(slides):
            img = item["image"]
            text = item.get("text", "").strip()
            mp3 = os.path.join(tmp_dir, f"s_{idx:03d}.mp3")
            clip = os.path.join(tmp_dir, f"c_{idx:03d}.mp4")

            if text:
                asyncio.run(tts_to_file(text, voice, mp3))
                cmd = [
                    "ffmpeg", "-y", "-loop", "1", "-i", img, "-i", mp3,
                    "-vf", "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fps=30",
                    "-c:v", "libx264", "-tune", "stillimage", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", clip,
                ]
            else:
                dur = str(item.get("duration", 3))
                cmd = [
                    "ffmpeg", "-y", "-loop", "1", "-t", dur, "-i", img,
                    "-f", "lavfi", "-t", dur, "-i", "anullsrc=r=44100:cl=stereo",
                    "-vf", "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black,fps=30",
                    "-c:v", "libx264", "-tune", "stillimage", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-shortest", clip,
                ]
            subprocess.run(cmd, check=True)
            clips.append(clip)

        concat_txt = os.path.join(tmp_dir, "list.txt")
        with open(concat_txt, "w", encoding="utf-8") as f:
            for c in clips:
                norm_c = c.replace(os.sep, "/")
                f.write(f"file '{norm_c}'\n")

        subprocess.run(
            ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", concat_txt, "-c", "copy", output_mp4],
            check=True,
        )
        print(f"Đã xuất video bài giảng hoàn chỉnh: {output_mp4} ({len(clips)} slide)")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description="Biến Slide JSON thành Video Bài Giảng có giọng đọc")
    p.add_argument("spec", help="Tệp JSON danh sách slide [{image, text}]")
    p.add_argument("-o", "--output", default="lecture.mp4", help="Tệp MP4 đầu ra")
    p.add_argument("-v", "--voice", default="vi-VN-HoaiMyNeural", help="Giọng đọc Edge-TTS")
    a = p.parse_args()
    make_lecture(a.spec, a.output, a.voice)
