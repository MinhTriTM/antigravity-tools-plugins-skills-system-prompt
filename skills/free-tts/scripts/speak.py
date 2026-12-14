#!/usr/bin/env python3
"""FreeTTS CLI wrapper sử dụng edge-tts (miễn phí, hỗ trợ giọng tiếng Việt Neural)."""
import argparse
import asyncio
import sys


async def synthesize(text: str, voice: str, rate: str, pitch: str, output: str, subs: str | None):
    try:
        import edge_tts
    except ImportError:
        print("Chưa cài edge-tts. Cài nhanh bằng: pip install edge-tts", file=sys.stderr)
        sys.exit(1)

    communicate = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
    submaker = edge_tts.SubMaker() if subs else None

    with open(output, "wb") as f:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] in ("WordBoundary", "SentenceBoundary") and submaker is not None:
                submaker.feed(chunk)

    if subs and submaker is not None:
        with open(subs, "w", encoding="utf-8") as sf:
            sf.write(submaker.get_srt() if subs.lower().endswith(".srt") else submaker.get_vtt())

    print(f"Đã tạo tệp âm thanh: {output}" + (f" | Phụ đề: {subs}" if subs else ""))


def main():
    p = argparse.ArgumentParser(description="FreeTTS — Chuyển văn bản thành giọng nói miễn phí (Edge Neural)")
    p.add_argument("text", help="Nội dung văn bản cần đọc (hoặc truyền @duong_dan_file.txt)")
    p.add_argument("-v", "--voice", default="vi-VN-HoaiMyNeural", help="Mã giọng đọc (mặc định: vi-VN-HoaiMyNeural)")
    p.add_argument("--rate", default="+0%", help="Tốc độ đọc (ví dụ: +10%%, -10%%)")
    p.add_argument("--pitch", default="+0Hz", help="Cao độ giọng (ví dụ: +2Hz, -2Hz)")
    p.add_argument("-o", "--output", default="freetts_output.mp3", help="Đường dẫn tệp MP3 đầu ra")
    p.add_argument("--subs", default=None, help="Đường dẫn tệp phụ đề đầu ra (.srt hoặc .vtt)")
    args = p.parse_args()

    text = args.text
    if text.startswith("@"):
        with open(text[1:], "r", encoding="utf-8") as f:
            text = f.read().strip()

    asyncio.run(synthesize(text, args.voice, args.rate, args.pitch, args.output, args.subs))


if __name__ == "__main__":
    main()
