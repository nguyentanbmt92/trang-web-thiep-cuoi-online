# In Ấn Tấn Nguyễn – Thiệp cưới online

Mỗi chiếc thiệp, là một câu chuyện.

- `index.html` – trang khách tự tạo thiệp (chọn mẫu, điền thông tin, chọn màu, dán link ảnh & link nhạc YouTube, font, kiểu mở thiệp, tạo link).
- `thiep.html` – trang thiệp khách mời mở. Nội dung thiệp nằm trong phần `#...` của link.
- `assets/common.js` – 65 mẫu riêng biệt (33 có ảnh, 32 không cần ảnh), 31 bảng màu, 321 font tiếng Việt (127 font Việt hoá ★ trong `assets/fonts/`), 6 kiểu mở thiệp, lịch âm.
- `assets/thumbs/` – ảnh thu nhỏ của các mẫu. `assets/demo/` – ảnh cưới mẫu (Unsplash, miễn phí bản quyền).

## Đưa lên mạng (miễn phí)
Kéo thả cả thư mục vào https://app.netlify.com/drop (hoặc GitHub Pages / Vercel / Cloudflare Pages).

## Ảnh
Khách dán link ảnh có sẵn (không cần máy chủ). Link chia sẻ Google Drive và Dropbox được tự chuyển thành link ảnh trực tiếp
(ảnh Google Drive phải bật chia sẻ "Bất kỳ ai có đường liên kết").

## Rút gọn link (TinyURL tự động)
Nút "✂️ Rút gọn tự động (TinyURL)" trong hộp "Thiệp đã sẵn sàng" tạo ngay link tinyurl.com/... và sao chép sẵn.
Cách hoạt động: file `_redirects` (đã có sẵn trong thư mục) báo cho Netlify chuyển tiếp địa chỉ `/api/tinyurl` sang TinyURL – vì vậy
nút này chạy khi website ở trên **Netlify**. Đừng xoá file `_redirects`. Ở nơi khác (mở file trên máy, localhost) nút sẽ tự dùng is.gd thay thế,
và vẫn có nút "Cách dự phòng" mở trang TinyURL hiện sẵn link ngắn.

## 3 mẫu Sang trọng dựng riêng
Song Hỷ Ngọc Trai, Monogram Đỏ Đen, Phong Bì Thiên Thanh: bố cục riêng trong `assets/bespoke.js` + `assets/bespoke.css`, đổi màu theo bảng màu khách chọn. Ảnh hoa môn: `assets/hoa-mon.webp`.

## 7 mẫu Hiện đại dựng riêng
Rừng Thông Tạp Chí · Phong Bì Hồng Sáp · Tiệm Ảnh Kỷ Niệm · Cát Tường Hỷ Sự · Ngân Hà Hẹn Ước · Tạp Chí LOVE · Đình Làng Xưa
(file `assets/bespoke2.js` + `assets/bespoke2.css`). Mỗi mẫu có màn mở thiệp riêng, album bấm phóng to (vuốt trái/phải),
form xác nhận tham dự kiểu nút chọn, hộp mừng cưới QR, đổi màu theo bảng màu khách chọn.

## Màn hình sao rơi (mục 14)
Màn hình nền tối chiếu LED/TV: 9 kiểu nền (sao băng, kim tuyến, ngân hà, bokeh, sao bạc, pháo hoa, rèm sao rơi LED,
hoàng gia tia sáng, đỏ son hỷ sự), khung vòng tròn vàng / khung hoa văn quanh tên, hoa văn 4 góc, 7 hiệu ứng chữ.
Nhạc: thư viện, link YouTube (chỉ phát khi chiếu toàn màn hình) hoặc tải file từ máy. **Tải video** ghép được nhạc
thư viện / file máy. File: `assets/slide.js`, `assets/slide-ui.js`, `assets/sl-music.js`.

## Slide cưới (mục 15)
Tải nhiều ảnh (hoặc lấy ảnh album thiệp), viết lời cho từng ảnh, kéo thả đổi thứ tự. 7 phong cách đang thịnh hành:
Điện ảnh, Polaroid, Cuộn phim, Lấp lánh vàng, Tối giản Hàn Quốc, Nhịp nhanh TikTok, Ánh sáng mơ màng; 8 kiểu chuyển ảnh;
7 hiệu ứng chữ; khung ngang 16:9 hoặc dọc 9:16; nhạc giống mục 14. Ảnh và file nhạc chỉ dùng trên máy, không gửi lên mạng.
File: `assets/photo-slide.js`, `assets/photo-slide-ui.js`.

## Mẫu Đình Làng Xưa
Thiệp lật từng trang toàn màn hình (vuốt / cuộn / bấm tên trang ở dưới), tranh cắt giấy vẽ riêng trong `assets/dinh-art.js`.

## Hiệu ứng chuyển động & Album
Mục "Hiệu ứng chuyển động" trong trang tạo thiệp: 24 kiểu hiện chữ (cả khối / từng từ / từng ký tự) và 17 kiểu hiện khung, ảnh, nội dung – giống Canva. Mã hiệu ứng nằm trong `assets/anim.css`.
Tick "Ẩn mục Album ảnh cưới" ở mục Ảnh để bỏ album khỏi thiệp.

## Link riêng cho từng khách
Thêm `?to=Tên khách` vào link (trang tạo thiệp có công cụ tạo hàng loạt).

## Nhạc nền – 2 lựa chọn
1) **Tải file nhạc MP3 lên** (nghe được trên MỌI thiết bị, kể cả Zalo/Messenger trên iPhone). Cần bật 1 lần: đăng ký miễn phí Cloudinary,
   tạo Upload preset kiểu *Unsigned*, rồi điền `cloudName` và `uploadPreset` vào `assets/cau-hinh.js` (hướng dẫn chi tiết trong file).
   Tuỳ chọn: tiệm bỏ sẵn file .mp3 vào `assets/nhac/` và khai tên trong `assets/nhac/danh-sach.js` → khách chỉ bấm chọn.
2) **Dán link YouTube**: nghe được trên Android và máy tính; iPhone phải mở link thiệp bằng Safari/Chrome mới nghe được.

## Nhạc nền (YouTube)
Mở bài hát trên YouTube → Chia sẻ → Sao chép đường liên kết → dán vào ô "Link nhạc".
Nhạc tự phát ngay trong trang tạo thiệp (khung xem trước) và khi khách bấm "Mở thiệp". Chọn được đoạn phát (vd 1:30 → 4:00), nhạc lặp lại trong đoạn đó.

Lưu ý quan trọng:
- YouTube KHÔNG phát khi mở trang bằng cách bấm đúp vào file trên máy (địa chỉ dạng file://).
  Hãy xem thử bằng file `XEM-THU-TREN-MAY.bat` (Windows) hoặc đưa website lên Netlify.
- Nhiều MV chính thức bị chủ sở hữu chặn phát trên trang khác. Khi đó trang tạo thiệp sẽ báo – hãy dùng bản "Lyrics", "Audio" hoặc "Cover" của bài hát.
- Ngoài YouTube vẫn nhận link Zing MP3, SoundCloud, file .mp3.

## Xem thử trên máy (Windows)
Bấm đúp `XEM-THU-TREN-MAY.bat` → trình duyệt tự mở trang tạo thiệp tại http://localhost:8080. Giữ cửa sổ đen mở trong khi xem; đóng cửa sổ để tắt.
Nếu Windows hỏi quyền tường lửa, có thể bấm "Huỷ" – trang chỉ chạy trên chính máy bạn.

## Thêm mẫu mới
Thêm dòng `T(...)` vào `TEMPLATES` trong `assets/common.js` (bảng màu: `P(...)` trong `PALETTES`), rồi tạo lại ảnh thu nhỏ trong `assets/thumbs/`
(mở `thiep.html?thumb=1&t=<mã-mẫu>` ở khung 360×640 và chụp màn hình).
