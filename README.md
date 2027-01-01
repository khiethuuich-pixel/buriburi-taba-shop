# Buri Tabadi — Website Bán Lẻ Taba Squishy

Website bán lẻ **taba squishy** của chủ tiệm **Buri Tabadi** (lấy cảm hứng từ chú heo hài hước trong truyện/hoạt hình Cu Shin), chạy hoàn toàn bằng HTML/CSS/JS tĩnh nên tải nhanh và triển khai miễn phí trên **GitHub Pages**.

## Tính năng chính
- **Giao diện chủ đề chủ tiệm Buri Tabadi**: tông kem ấm kiểu giấy manga, điểm nhấn hồng phấn, vàng bơ & tím/xanh chàm hiệp sĩ.
- **Kệ hàng trực quan**: 10 mẫu taba lẻ + 1 Hộp Quà Combo 4 bé, lọc theo danh mục, tìm kiếm tiếng Việt, sắp xếp theo giá/độ mềm.
- **Chi tiết sản phẩm & chọn mùi hương**: chọn mùi hương/phân loại, số lượng, xem kích thước, trọng lượng, độ mềm dẻo.
- **Giỏ hàng thông minh (`localStorage`)**:
  - Thanh tiến độ **Freeship đơn từ 199.000đ**
  - Áp dụng mã giảm giá mẫu: `BURITABADI10` / `BURIBURI10` (giảm 10% tối đa 30K), `CUSHIN20` (giảm 20K cho đơn từ 150K), `FREESHIP`
- **Tạo đơn & xuất tin nhắn chốt đơn**: hỗ trợ COD hoặc chuyển khoản, lưu lịch sử đơn tại máy, nút **Sao chép đơn hàng** & mở **Zalo** gửi shop.
- **Tương tác vui nhộn**: chạm vào chú heo chủ tiệm Buri Tabadi để nghe câu thoại + hiệu ứng bóp đàn hồi + bật/tắt âm thanh bóp squishy (Web Audio API).

## Cách chỉnh sửa thông tin shop & sản phẩm
Tất cả cấu hình nằm gọn trong file [`js/products.js`](js/products.js):
1. Đổi `phone`, `zalo`, `facebook`, `tiktok`, `address` trong `window.SHOP_CONFIG`.
2. Đổi thông tin ngân hàng thật trong mục `bank` (`bankName`, `accountNumber`, `accountName`).
3. Sửa giá, tên, mô tả hoặc thêm sản phẩm mới trong `window.PRODUCTS`.
4. Thay ảnh thật bằng cách chép ảnh vào `assets/img/` rồi sửa trường `image` tương ứng.

## Cấu trúc thư mục
```
buriburi-taba-shop/
├── index.html          # Trang cửa hàng chính
├── css/styles.css      # Giao diện responsive & hiệu ứng đàn hồi
├── js/products.js      # Cấu hình shop, giá, danh mục, đánh giá & FAQ
├── js/app.js           # Xử lý giỏ hàng, mã giảm giá, chốt đơn & âm thanh
├── assets/img/         # Bộ ảnh minh họa & ảnh sản phẩm taba
└── .nojekyll           # Tắt Jekyll để GitHub Pages phục vụ nhanh
```

## Mở web bằng GitHub Pages
Sau khi đẩy code lên nhánh `main`, bật **Settings → Pages → Build and deployment → Source: Deploy from a branch (`main` / `/ (root)`)**.

- Cửa hàng 2D: `https://khiethuuich-pixel.github.io/buriburi-taba-shop/`
- **Cửa hàng 3D (Three.js):** `https://khiethuuich-pixel.github.io/buriburi-taba-shop/shop3d.html`
