# Bé Học Đánh Vần
App Android giúp bé 5–6 tuổi học đánh vần, tập viết và luyện đọc tiếng Việt, theo trình tự âm – vần của sách Tiếng Việt 1 "Kết nối tri thức với cuộc sống".
- `src/`: mã nguồn (data.js giáo trình, viet.js bộ đánh vần, games.js trò chơi, write.js tập viết, miu.js mèo Miu)
- `web/`: bản đóng gói vào APK; `art/`: bảng tranh gốc; `voice/phrases.json`: lời cần thu
- `tools/`: check.mjs (kiểm tra từ chỉ dùng âm đã học), collect.mjs (gom lời), make_voice.py (thu giọng Google), cut.py (cắt tranh), strokes.py (nét chữ)
- Đẩy lên `main` là tự dựng APK trong mục Releases.
