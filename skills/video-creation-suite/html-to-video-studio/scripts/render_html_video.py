#!/usr/bin/env python3
"""Kết xuất tệp HTML5/CSS/GSAP thành video MP4 mượt mà (frame-accurate) bằng Playwright + FFmpeg."""
import argparse
import os
import shutil
import subprocess
import tempfile
from playwright.sync_api import sync_playwright


def render_html_to_video(html_path: str, output_mp4: str, width: int, height: int, fps: int, duration: float):
    total_frames = max(1, int(round(fps * duration)))
    abs_url = "file:///" + os.path.abspath(html_path).replace("\\", "/")
    tmp_dir = tempfile.mkdtemp(prefix="html2vid_")
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": width, "height": height})
            page.goto(abs_url, wait_until="networkidle")
            for i in range(total_frames):
                t = i / fps
                page.evaluate("t => { if (typeof window.seekTo === 'function') window.seekTo(t); }", t)
                page.screenshot(path=os.path.join(tmp_dir, f"frame_{i:06d}.png"))
            browser.close()

        cmd = [
            "ffmpeg", "-y", "-framerate", str(fps),
            "-i", os.path.join(tmp_dir, "frame_%06d.png"),
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
            output_mp4,
        ]
        subprocess.run(cmd, check=True)
        print(f"Đã kết xuất video thành công: {output_mp4} ({total_frames} khung hình @ {fps}fps)")
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Chuyển tệp HTML thành video MP4 bằng Playwright + FFmpeg")
    ap.add_argument("html", help="Đường dẫn tệp HTML nguồn")
    ap.add_argument("-o", "--output", default="output.mp4", help="Tệp MP4 đầu ra")
    ap.add_argument("--width", type=int, default=1920)
    ap.add_argument("--height", type=int, default=1080)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--duration", type=float, default=5.0, help="Thời lượng video (giây)")
    args = ap.parse_args()
    render_html_to_video(args.html, args.output, args.width, args.height, args.fps, args.duration)
