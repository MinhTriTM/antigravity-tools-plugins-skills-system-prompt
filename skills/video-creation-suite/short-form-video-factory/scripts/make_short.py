#!/usr/bin/env python3
"""Tạo nhanh video ngắn dọc 9:16 (1080x1920) từ nền video/ảnh + giọng đọc MP3 + phụ đề SRT."""
import argparse
import os
import subprocess


def build_short(bg: str, audio: str, subs: str | None, output: str):
    vf_parts = [
        "scale=1080:1920:force_original_aspect_ratio=increase",
        "crop=1080:1920",
        "fps=30",
    ]
    if subs and os.path.exists(subs):
        esc = os.path.abspath(subs).replace("\\", "/").replace(":", "\\:")
        vf_parts.append(
            f"subtitles='{esc}':force_style='FontName=Arial,FontSize=18,Bold=1,"
            "PrimaryColour=&H0000FFFF,OutlineColour=&H00000000,Outline=2,Shadow=1,"
            "Alignment=2,MarginV=120'"
        )

    is_image = bg.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))
    cmd = ["ffmpeg", "-y"]
    if is_image:
        cmd += ["-loop", "1", "-i", bg]
    else:
        cmd += ["-stream_loop", "-1", "-i", bg]
    cmd += [
        "-i", audio,
        "-vf", ",".join(vf_parts),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
        "-c:a", "aac", "-b:a", "192k", "-shortest",
        output,
    ]
    subprocess.run(cmd, check=True)
    print(f"Đã xuất video ngắn 9:16 thành công: {output}")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description="Tạo video ngắn 9:16 tự động bằng FFmpeg")
    p.add_argument("--bg", required=True, help="Video hoặc ảnh nền")
    p.add_argument("--audio", required=True, help="Tệp giọng đọc MP3/WAV")
    p.add_argument("--subs", default=None, help="Tệp phụ đề SRT/ASS (tùy chọn)")
    p.add_argument("-o", "--output", default="short_9x16.mp4", help="Tệp MP4 đầu ra")
    a = p.parse_args()
    build_short(a.bg, a.audio, a.subs, a.output)
