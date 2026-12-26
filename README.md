# ✍️ EssayBuilder

**Xây dựng bài luận có cấu trúc** — 4 loại bài luận, tự động đếm chữ & tiến độ, xuất Markdown.

## Tính năng

- 4 **kiểu bài** — Opinion · Argument · Report · Summary
- 🎯 **Cấu trúc cố định** — hook → thesis → body → conclusion (5 phần)
- 📊 **Tiến độ tự động** — đếm chữ theo từng phần + % tổng (theo mục tiêu)
- 💡 **Gợi ý mỗi phần** — ghi chú hướng dẫn + target words
- ✨ **Auto-save** — localStorage, resume sau reload
- ⬇️ **Xuất Markdown** — tải file .md sạch
- 💾 **Lưu lại** — Ctrl/Cmd+S
- 🧪 **11 unit test** (node:test)

## Cấu trúc

```
essay-builder/
├── index.html        # Trang SPA (kiểu bài / editor)
├── style.css         # Dark glassmorphism
├── app.js            # State machine, render, keyboard, export
├── data.js           # 4 kiểu bài × 5 phần
├── js/
│   └── utils.js      # countWords, sectionStats, computeQuality, exportMarkdown (thuần)
├── tests/
│   └── utils.test.js # 11 tests
├── package.json
├── LICENSE
└── README.md
```

## Cách chạy

**Cách 1 — Mở trực tiếp:** `index.html` trong trình duyệt.

**Cách 2 — Local server:**
```bash
python3 -m http.server 8080
# mở http://127.0.0.1:8080/
```

## Chạy test

```bash
npm test
```

**11 tests pass** ✓

## Tính năng

- **Cấu trúc**: 5 phần cho mỗi loại (hook / thesis / 2 body / conclusion)
- **Mục tiêu**: 250–400 từ mỗi loại, auto-compute %
- **Auto-save**: lưu trong `localStorage` sau mỗi input, resume khi load lại
- **Export**: tạo file Markdown sạch với tiêu đề, phần, giới hạn từ

## License

MIT — xem file [LICENSE](./LICENSE).
