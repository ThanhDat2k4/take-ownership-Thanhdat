# SUBMISSION

## URL mở app

Chạy `npm run dev` rồi mở trình duyệt:

- **Store:** http://localhost:5173
- **Admin:** http://localhost:5173/admin
- **Tra cứu đơn hàng:** http://localhost:5173/orders/lookup

Backend API chạy tại http://localhost:8000 (không cần mở trực tiếp).

---

## Extras đã làm

| Mục | Chi tiết |
|---|---|
| Sort sản phẩm | Theo giá tăng/giảm và theo pin tốt nhất trước |
| Cart tồn tại sau refresh | Lưu trong `localStorage`, key `take-ownership-cart` |
| Validate SĐT và email khi checkout | SĐT đúng 10 số bắt đầu `0`; email dạng `name@domain.com` |
| Xóa sản phẩm trong admin | Có hộp thoại xác nhận trước khi xóa |
| Đổi trạng thái đơn hàng trong admin | Dropdown inline; chuyển sang Cancelled tự hoàn stock |
| Tra cứu đơn theo SĐT | Khách nhập SĐT tại `/orders/lookup`, thấy danh sách đơn và trạng thái |
| Admin overview | Doanh thu (không tính đơn Cancelled), số đơn, danh sách sản phẩm sắp hết hàng (stock ≤ 3) |

**Extra tự chọn:** Admin sidebar layout — khu admin có thanh nav trái cố định (`Overview / Products / Orders`), chuyển trang không reload toàn bộ app.

---

## Những gì chưa xong

- **Playwright E2E** chưa chạy được (cần `npx playwright install chrome` lần đầu, và memory máy quá thấp trong lúc build).
- **`npm test` đầy đủ** (Vitest + pytest chạy ổn; phần Playwright cần Chrome được cài sẵn).
- Branch `crew/mate/phase-3` và `crew/mate/phase-4` chưa được merge vào `main` — cần tự merge PR trên GitHub.

---

## Bước cài thêm (nếu chưa có)

```bash
# 1. Cài dependencies
npm install

# 2. (Lần đầu) Cài Chromium cho Playwright
npx playwright install chrome

# 3. Chạy app
npm run dev

# 4. Reset dữ liệu về mẫu gốc (10 sản phẩm, không có đơn hàng)
npm run seed

# 5. Chạy toàn bộ test
npm test
```

> **Lưu ý:** Python 3.12+ và `uv` phải được cài trước. `npm install` tự chạy `uv sync` qua `postinstall`.
