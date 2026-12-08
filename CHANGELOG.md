# Lịch Sử Cập Nhật (Changelog) — VN ETS Simulation Platform

Tài liệu này ghi nhận chi tiết toàn bộ các tính năng mới, cải tiến và bản sửa lỗi mỗi lần triển khai lên bản live (GitHub `main`).

---

## [2026-12-07] — Xem/Ẩn Mật Khẩu, Thời Gian Triển Khai Công Nghệ & Tối Ưu Bố Cục Admin

### ✨ Tính năng mới
- **Xem/ẩn mật khẩu & đối chiếu xác nhận mật khẩu trực tiếp**:
  - Thêm nút bấm hiện/ẩn mật khẩu (biểu tượng mắt) trên tất cả các ô nhập mật khẩu tại trang Đăng nhập, Đăng ký (`LoginPage.jsx`) và Cổng xác thực Admin (`AdminLoginModal.jsx`).
  - Bổ sung chỉ báo đối chiếu tức thì (màu viền + thông báo khớp/chưa khớp) tại ô Xác nhận mật khẩu khi đăng ký tài khoản.
- **Thời gian triển khai (Implementation Lead Time) cho 12 biện pháp giảm phát thải**:
  - Bổ sung thời gian nghiên cứu, đầu tư và lắp đặt phù hợp theo đặc thù kỹ thuật của từng ngành (0 năm cho hiệu chỉnh vận hành; 1–2 năm cho thiết bị & chuyển đổi nhiên liệu như đồng đốt sinh khối/nhiên liệu thay thế AF; 3–4 năm cho đại tu lò EAF, Oxy-fuel, CCUS và H2-DRI).
  - Vốn đầu tư (Capex) được ghi nhận ngay khi khởi công; kết quả cắt giảm phát thải và tiết kiệm chi phí vận hành (Opex) chỉ tự động kích hoạt khi dự án hoàn tất thời gian xây dựng và đi vào năm vận hành (`IN_CONSTRUCTION` → `RAMPING_UP` → `OPERATIONAL`).
  - Hỗ trợ đồng bộ cả chu kỳ tuân thủ **2 năm/kỳ** và **1 năm/kỳ**.
  - Hiển thị tiến độ xây dựng, dự báo năm/kỳ vận hành, cảnh báo dự án vượt khung thí điểm (sau 2030) trên bàn công nghệ giảm phát thải (`AbatementDesk`), thanh tóm tắt cơ sở (`FacilityDashboard`), và xuất chi tiết trong Sheet 4 của file Excel kiểm toán (`exportAuditExcel.js`).
- **Tối ưu hóa bố cục Bàn Điều Hành (Admin Console)**:
  - Chuyển mục **"Yếu Tố Tăng Trưởng Phát Thải Doanh Nghiệp Theo Kỳ (Quốc Gia Đang Phát Triển)"** sang cột **"Quy Mô Cơ Sở Tham Gia & Phân Hóa Công Nghệ"**, tách bạch hoàn toàn khỏi bảng **"Điều Chỉnh Hạn Ngạch Theo % Cho Các Kỳ"**.

### 🐛 Sửa lỗi & Cải tiến
- Cố định trường phát thải gốc chưa cắt giảm (`unmitigatedEmissions`) khi tính toán cắt giảm từ công nghệ, đảm bảo mỗi biện pháp trừ đúng lượng tấn thiết kế theo hệ số phát thải thực tế của cơ sở.
- Cập nhật logic AI Bot để ưu tiên đầu tư các công nghệ có thời gian triển khai kịp vận hành trong giai đoạn thí điểm.
- Gỡ bỏ tài liệu `CarbonSim--Specs.pdf` khỏi toàn bộ lịch sử kho lưu trữ GitHub và thêm vào `.gitignore`.

---

## [2026-11-27] — Tự Động Nộp Trả/Banking, Khấu Trừ Nợ Vi Phạm & Xuất Excel Kiểm Toán (`1e1d719`)

### ✨ Tính năng mới
- **Cơ chế Nộp trả & Lưu giữ tự động (Auto-Surrender & Auto-Banking)**:
  - Khi kết thúc kỳ tuân thủ, mọi cơ sở chưa bấm nộp thủ công sẽ được hệ thống tự động thực thi gói nộp tối ưu: ưu tiên dùng tín chỉ bù trừ (tối đa 30% theo Nghị định 06/2022/NĐ-CP) → hạn ngạch khả dụng → vay hạn ngạch (nếu bật).
  - Toàn bộ hạn ngạch dôi dư sau khi hoàn thành nghĩa vụ tự động được lưu giữ (`banking`) và cộng dồn sang kỳ kế tiếp.
- **Khấu trừ cưỡng chế nợ thiếu hụt vào kỳ sau (Mandatory Deficit Debt Carryover)**:
  - Áp dụng chuẩn mực Nghị định 06 / Điều 16 EU ETS: việc nộp phạt tiền không thay thế nghĩa vụ nộp trả hạn ngạch; phần hạn ngạch thiếu hụt chưa nộp ở kỳ trước sẽ tự động bị khấu trừ trực tiếp vào đợt cấp phát miễn phí của kỳ tiếp theo.
- **Yếu tố Tăng trưởng Phát thải Doanh nghiệp (Developing Country Context)**:
  - Cho phép cấu hình mức tăng trưởng phát thải cơ sở qua từng kỳ theo hai chế độ: **Phân hóa theo ngành** (Nhiệt điện, Thép, Xi măng theo Quy hoạch điện VIII) hoặc **Đồng đều**.
- **Xuất Báo cáo Excel Kiểm toán Đa kỳ (`exportAuditExcel.js`)**:
  - Xuất file `.xlsx` 4 sheet ở cuối mỗi lần mô phỏng (`1. PhatThai_HanNgach_CacKy`, `2. TienTrinh_HeThong`, `3. NhatKy_GiaoDich`, `4. DuAn_GiamPhatThai`) thể hiện đầy đủ phát thải, cấp phát, số nộp, lưu giữ banking và nợ khấu trừ của từng cơ sở qua tất cả các kỳ.

### 🐛 Sửa lỗi
- **Khóa chốt chặn quyết toán trước khi chuyển kỳ**: Bắt buộc tự động chạy `settleCompliance()` trong `advanceToNextPeriod()` và `/api/phase/next-period` nếu admin bấm chuyển kỳ trực tiếp mà chưa bấm chốt sổ, xử lý triệt để lỗi cộng dồn hạn ngạch cũ chưa nộp (khắc phục hiện tượng P01 dư khống +64.000 hạn ngạch ở Kỳ 2).

---

## [2026-11-26] — Bảng Xếp Hạng Hiệu Quả Kinh Tế & Biểu Đồ Giao Dịch Toàn Phiên (`c45f4e6`, `8de1f81`, `74117a5`)

### ✨ Tính năng mới
- **Bảng xếp hạng Tuân thủ Hiệu quả Kinh tế nhất**: Xếp hạng các cơ sở đã đạt tuân thủ theo chi phí bình quân thấp nhất trên mỗi tấn phát thải (`$/tCO2e`), vinh danh các cơ sở chủ động khử các-bon và giao dịch hiệu quả.
- **Biểu đồ Diễn biến Giá Toàn Phiên**: Hiển thị đầy đủ toàn bộ các giao dịch hạn ngạch và tín chỉ bù trừ phát sinh trong suốt phiên giả lập, đồng thời tự động làm mới sạch khi khởi tạo lại phiên.
- **Đơn giản hóa điều khiển AI Bot**: Chuyển cấu hình bot sang thanh trượt mục tiêu tỷ lệ tuân thủ toàn thị trường và tối ưu hóa thanh khoản khớp lệnh liên tục.

### 🐛 Sửa lỗi & Hạ tầng
- Sửa lỗi phụ thuộc `vite build` khi triển khai trên hạ tầng Render cloud (`4476bd3`).

---

## [2026-11-25] — Khởi Tạo Nền Tảng Mô Phỏng VN ETS (`1258026`)

### 🚀 Ra mắt phiên bản đầu tiên
- Triển khai nền tảng mô phỏng thị trường các-bon đa người chơi thời gian thực với 110 cơ sở thuộc 3 ngành trọng điểm (Nhiệt điện, Xi măng, Thép).
- Tích hợp Sàn giao dịch sổ lệnh (Hạn ngạch & Tín chỉ bù trừ), Giao dịch thỏa thuận trực tiếp OTC 2 bước, Bàn công nghệ giảm phát thải MAC, Vay mượn hạn ngạch, Bàn điều hành Admin Console, Song ngữ Việt/Anh, Đa tiền tệ USD/VNĐ và Giao diện Sáng/Tối.
