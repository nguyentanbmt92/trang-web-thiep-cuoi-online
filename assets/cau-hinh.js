/* =====================================================================
   CẤU HÌNH CỦA TIỆM
   Tải file nhạc MP3 lên (để thiệp phát nhạc trên MỌI thiết bị, kể cả Zalo trên iPhone)
   dùng dịch vụ miễn phí Cloudinary. Làm 1 lần:
   1) Đăng ký miễn phí tại https://cloudinary.com (Sign up – miễn phí).
   2) Vào Dashboard → chép "Cloud name" (vd: dxyz123) → dán vào cloudName bên dưới.
   3) Vào Settings (bánh răng) → Upload → Upload presets → Add upload preset:
        - Signing mode: Unsigned
        - Folder: thiep-nhac (tuỳ chọn)
      Bấm Save → chép tên preset (vd: thiep_nhac) → dán vào uploadPreset bên dưới.
   4) Lưu file này, đưa lại cả thư mục website lên Netlify.
   Không cần (và KHÔNG được) điền API Secret ở đây.
   ===================================================================== */
window.CAU_HINH = {
  cloudinary: {
    cloudName: '',      // vd: 'dxyz123'
    uploadPreset: '',   // vd: 'thiep_nhac'
  },
};
