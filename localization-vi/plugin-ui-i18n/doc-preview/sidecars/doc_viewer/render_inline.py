import argparse
import base64
import hashlib
import html
import io
import json
import os
import subprocess
import sys
import tempfile
import time
from PIL import Image

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
RENDER_DOC_PY = os.path.join(SCRIPT_DIR, "render_doc.py")
CACHE_ROOT = os.path.join(tempfile.gettempdir(), "agy_doc_preview_cache")
ACTIVE_PTR = os.path.join(CACHE_ROOT, "_active.json")


def ensure_utf8_stdio() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")


def compute_cache_id(full_path: str) -> str:
    st = os.stat(full_path)
    key = f"{full_path}|{st.st_size}|{int(st.st_mtime * 1000)}"
    return hashlib.sha1(key.encode("utf-8")).hexdigest()


def ensure_rendered_pages(full_path: str) -> tuple[str, int]:
    os.makedirs(CACHE_ROOT, exist_ok=True)
    cache_id = compute_cache_id(full_path)
    out_dir = os.path.join(CACHE_ROOT, cache_id)
    manifest_path = os.path.join(out_dir, "manifest.json")

    if os.path.exists(manifest_path):
        try:
            with open(manifest_path, "r", encoding="utf-8") as f:
                manifest = json.load(f)
            if manifest and int(manifest.get("pageCount", 0)) > 0:
                return out_dir, int(manifest["pageCount"])
        except Exception:
            pass

    os.makedirs(out_dir, exist_ok=True)
    proc = subprocess.run(
        [sys.executable, RENDER_DOC_PY, full_path, out_dir],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=120,
    )
    if proc.returncode != 0:
        raise RuntimeError(proc.stderr.strip() or proc.stdout.strip() or "render_doc.py failed")

    page_count = 0
    for line in reversed((proc.stdout or "").splitlines()):
        try:
            obj = json.loads(line.strip())
            if obj and obj.get("ok") and obj.get("pages"):
                page_count = int(obj["pages"])
                break
        except Exception:
            continue
    if page_count <= 0:
        raise RuntimeError("render_doc.py returned invalid page count")
    manifest = {
        "name": os.path.basename(full_path),
        "ext": os.path.splitext(full_path)[1].lower(),
        "path": full_path,
        "pageCount": page_count,
    }
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False)
    return out_dir, page_count


def write_active_ptr(full_path: str) -> None:
    os.makedirs(CACHE_ROOT, exist_ok=True)
    with open(ACTIVE_PTR, "w", encoding="utf-8") as f:
        json.dump({"path": full_path, "ts": int(time.time() * 1000)}, f, ensure_ascii=False)


def encode_page_jpeg_b64(png_path: str, max_width: int = 960, quality: int = 82) -> str:
    with Image.open(png_path) as img:
        rgb = img.convert("RGB")
        if rgb.width > max_width:
            ratio = max_width / float(rgb.width)
            new_h = max(1, int(round(rgb.height * ratio)))
            rgb = rgb.resize((max_width, new_h), Image.Resampling.LANCZOS)
        buf = io.BytesIO()
        rgb.save(buf, format="JPEG", quality=quality, optimize=True)
        return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("ascii")


def format_size(size_bytes: int) -> str:
    if size_bytes < 1024:
        return f"{size_bytes} B"
    if size_bytes < 1024 * 1024:
        return f"{size_bytes / 1024:.1f} KB"
    return f"{size_bytes / (1024 * 1024):.2f} MB"


def build_inline_html(
    file_name: str,
    ext: str,
    file_size: int,
    total_pages: int,
    pages_data: list[str],
) -> str:
    safe_name = html.escape(file_name)
    badge = html.escape(ext.lstrip(".").upper() or "DOC")
    size_str = html.escape(format_size(file_size))
    embedded_count = len(pages_data)
    truncated_note = (
        f"Chỉ nhúng {embedded_count}/{total_pages} trang đầu, nhấn nút bên dưới để xem toàn bộ"
        if embedded_count < total_pages
        else f"Tổng {total_pages} trang"
    )
    pages_json = json.dumps(pages_data, ensure_ascii=False)

    return f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{safe_name}</title>
  <style>
    * {{ box-sizing: border-box; }}
    body {{
      margin: 0;
      padding: 0;
      background: transparent;
      color: var(--foreground, #1e293b);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif;
      font-size: 12px;
      line-height: 1.4;
    }}
    .wrap {{
      border: 1px solid var(--border, #cbd5e1);
      border-radius: 10px;
      background: var(--card, #ffffff);
      overflow: hidden;
    }}
    .hdr {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 10px;
      border-bottom: 1px solid var(--border, #e2e8f0);
      background: var(--sidebar, #f8fafc);
    }}
    .title-group {{
      display: flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
      flex: 1;
    }}
    .fmt-badge {{
      flex: 0 0 auto;
      padding: 2px 6px;
      border-radius: 5px;
      background: var(--primary, #2563eb);
      color: var(--primary-foreground, #ffffff);
      font-weight: 600;
      font-size: 11px;
      letter-spacing: 0.3px;
    }}
    .doc-title {{
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: var(--foreground, #0f172a);
    }}
    .doc-meta {{
      flex: 0 0 auto;
      color: var(--muted-foreground, #64748b);
      font-size: 11px;
      white-space: nowrap;
    }}
    .ctrls {{
      display: flex;
      align-items: center;
      gap: 4px;
      flex: 0 0 auto;
    }}
    .btn {{
      border: 1px solid var(--border, #cbd5e1);
      background: var(--card, #ffffff);
      color: var(--foreground, #1e293b);
      border-radius: 6px;
      padding: 3px 8px;
      font-size: 11px;
      cursor: pointer;
      white-space: nowrap;
    }}
    .btn:hover:not(:disabled) {{
      border-color: var(--primary, #2563eb);
      color: var(--primary, #2563eb);
    }}
    .btn:disabled {{ opacity: 0.45; cursor: not-allowed; }}
    .page-ind {{
      padding: 2px 7px;
      border-radius: 999px;
      border: 1px solid var(--border, #cbd5e1);
      background: var(--card, #ffffff);
      font-variant-numeric: tabular-nums;
      font-size: 11px;
    }}
    .stage {{
      height: 340px;
      overflow-y: auto;
      overflow-x: auto;
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
      background: var(--background, #f1f5f9);
    }}
    .card {{
      flex: 0 0 auto;
      width: 100%;
      max-width: 720px;
      background: #ffffff;
      border: 1px solid var(--border, #cbd5e1);
      border-radius: 6px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      overflow: hidden;
    }}
    .card img {{
      display: block;
      width: 100%;
      height: auto;
      user-select: none;
    }}
    .card-cap {{
      padding: 3px 8px;
      font-size: 11px;
      color: #64748b;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
      text-align: center;
    }}
    .ftr {{
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 6px 10px;
      border-top: 1px solid var(--border, #e2e8f0);
      background: var(--card, #ffffff);
      overflow-x: auto;
      scrollbar-width: thin;
    }}
    .dot {{
      flex: 0 0 auto;
      min-width: 24px;
      height: 22px;
      padding: 0 6px;
      border-radius: 999px;
      border: 1px solid var(--border, #cbd5e1);
      background: var(--sidebar, #f8fafc);
      color: var(--foreground, #334155);
      font-size: 11px;
      cursor: pointer;
    }}
    .dot.active {{
      background: var(--primary, #2563eb);
      border-color: var(--primary, #2563eb);
      color: var(--primary-foreground, #ffffff);
      font-weight: 600;
    }}
    .ftr-note {{
      margin-left: auto;
      padding-left: 8px;
      flex: 0 0 auto;
      color: var(--muted-foreground, #64748b);
      font-size: 11px;
      white-space: nowrap;
    }}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="hdr">
      <div class="title-group">
        <span class="fmt-badge">{badge}</span>
        <span class="doc-title" title="{safe_name}">{safe_name}</span>
        <span class="doc-meta">{size_str}</span>
      </div>
      <div class="ctrls">
        <button id="prevBtn" class="btn">◀</button>
        <span id="pageInd" class="page-ind">1 / {embedded_count}</span>
        <button id="nextBtn" class="btn">▶</button>
        <button id="modeBtn" class="btn" title="Chuyển chế độ một trang / cuộn liên tục">Liên tục</button>
        <button id="zoomBtn" class="btn" title="Đổi tỷ lệ thu phóng">100%</button>
      </div>
    </div>
    <div id="stage" class="stage"></div>
    <div id="ftr" class="ftr">
      <span class="ftr-note">{html.escape(truncated_note)}</span>
    </div>
  </div>
  <script>
    const PAGES = {pages_json};
    const stage = document.getElementById('stage');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const pageInd = document.getElementById('pageInd');
    const modeBtn = document.getElementById('modeBtn');
    const zoomBtn = document.getElementById('zoomBtn');
    const ftr = document.getElementById('ftr');

    let current = 1;
    let scrollAll = true;
    const ZOOMS = [100, 130, 80];
    let zoomIdx = 0;

    function updateMeta() {{
      pageInd.textContent = current + ' / ' + PAGES.length;
      prevBtn.disabled = current <= 1;
      nextBtn.disabled = current >= PAGES.length;
      modeBtn.textContent = scrollAll ? 'Một trang' : 'Liên tục';
      zoomBtn.textContent = ZOOMS[zoomIdx] + '%';
      ftr.querySelectorAll('.dot').forEach((d, idx) => {{
        d.classList.toggle('active', idx + 1 === current);
      }});
    }}

    function makeCard(idx, src) {{
      const card = document.createElement('div');
      card.className = 'card';
      card.dataset.page = String(idx);
      const maxW = Math.round(720 * ZOOMS[zoomIdx] / 100);
      card.style.maxWidth = maxW + 'px';
      const img = document.createElement('img');
      img.src = src;
      img.alt = 'Trang ' + idx;
      card.appendChild(img);
      const cap = document.createElement('div');
      cap.className = 'card-cap';
      cap.textContent = 'Trang ' + idx + ' / ' + PAGES.length;
      card.appendChild(cap);
      return card;
    }}

    function render() {{
      stage.innerHTML = '';
      if (scrollAll) {{
        PAGES.forEach((src, i) => stage.appendChild(makeCard(i + 1, src)));
      }} else {{
        stage.appendChild(makeCard(current, PAGES[current - 1]));
        stage.scrollTop = 0;
      }}
      updateMeta();
    }}

    function goPage(p) {{
      if (p < 1 || p > PAGES.length) return;
      current = p;
      if (scrollAll) {{
        const target = stage.querySelector('.card[data-page="' + p + '"]');
        if (target) target.scrollIntoView({{ behavior: 'smooth', block: 'start' }});
        updateMeta();
      }} else {{
        render();
      }}
    }}

    // Build footer jump dots before note
    const noteEl = ftr.querySelector('.ftr-note');
    PAGES.forEach((_, i) => {{
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dot';
      b.textContent = String(i + 1);
      b.addEventListener('click', () => goPage(i + 1));
      ftr.insertBefore(b, noteEl);
    }});

    stage.addEventListener('scroll', () => {{
      if (!scrollAll) return;
      const top = stage.getBoundingClientRect().top + 30;
      for (const c of stage.querySelectorAll('.card')) {{
        const r = c.getBoundingClientRect();
        if (r.bottom >= top) {{
          const p = parseInt(c.dataset.page || '1', 10);
          if (p !== current) {{
            current = p;
            updateMeta();
          }}
          break;
        }}
      }}
    }});

    prevBtn.addEventListener('click', () => goPage(current - 1));
    nextBtn.addEventListener('click', () => goPage(current + 1));
    modeBtn.addEventListener('click', () => {{
      scrollAll = !scrollAll;
      render();
      if (scrollAll) goPage(current);
    }});
    zoomBtn.addEventListener('click', () => {{
      zoomIdx = (zoomIdx + 1) % ZOOMS.length;
      render();
      if (scrollAll) goPage(current);
    }});

    render();
  </script>
</body>
</html>
"""


def main():
    ensure_utf8_stdio()
    parser = argparse.ArgumentParser(description="Build a self-contained inline HTML preview widget for <agent-embed>.")
    parser.add_argument("input_path", help="Path to PDF / Word / PPT / Excel file")
    parser.add_argument("output_html", help="Destination .html artifact path")
    parser.add_argument("--max-pages", type=int, default=20, help="Maximum pages to embed inline")
    parser.add_argument("--width", type=int, default=960, help="Inline JPEG width in pixels")
    parser.add_argument("--quality", type=int, default=82, help="Inline JPEG quality (1-95)")
    args = parser.parse_args()

    full_path = os.path.abspath(args.input_path)
    if not os.path.exists(full_path):
        raise FileNotFoundError(full_path)

    out_dir, total_pages = ensure_rendered_pages(full_path)
    write_active_ptr(full_path)

    limit = max(1, min(total_pages, args.max_pages))
    pages_data = []
    for p in range(1, limit + 1):
        png_path = os.path.join(out_dir, f"page_{p:03d}.png")
        if os.path.exists(png_path):
            pages_data.append(encode_page_jpeg_b64(png_path, max_width=args.width, quality=args.quality))

    html_text = build_inline_html(
        file_name=os.path.basename(full_path),
        ext=os.path.splitext(full_path)[1],
        file_size=os.path.getsize(full_path),
        total_pages=total_pages,
        pages_data=pages_data,
    )
    out_html = os.path.abspath(args.output_html)
    os.makedirs(os.path.dirname(out_html), exist_ok=True)
    with open(out_html, "w", encoding="utf-8") as f:
        f.write(html_text)

    print(
        json.dumps(
            {
                "ok": True,
                "path": full_path,
                "outputHtml": out_html,
                "totalPages": total_pages,
                "embeddedPages": len(pages_data),
                "htmlBytes": len(html_text.encode("utf-8")),
            },
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    main()
