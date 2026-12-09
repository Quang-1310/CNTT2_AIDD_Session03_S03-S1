# Thiết kế: Mục "Đến hạn hôm nay" cho ứng dụng Todo

## 1. Vì sao chọn việc này

Trong mã nguồn gốc (`src/filters.js` và `src/report.js`), ứng dụng chia các việc chưa xong thành hai nhóm:
- `overdue(tasks, now)` lấy các việc có `t.due < today` (đã quá hạn).
- `upcoming(tasks, now, days)` lấy các việc có `t.due >= day(1) && t.due <= day(days)` (từ ngày mai trở đi).

Khoảng trống ở giữa (`t.due === today`) khiến các việc đến hạn ngay trong ngày hiện tại biến mất khỏi cả báo cáo chung lẫn báo cáo riêng. Ví dụ khi chạy báo cáo ngày `2026-12-10`, cả `T3` (`Sửa lỗi đăng nhập`, Nam) và `T6` (`Cập nhật thư viện`, chưa giao) đều có hạn `2026-12-10` nhưng không hiện ở bất kỳ mục nào. Bổ sung mục `Đến hạn hôm nay:` giải quyết đúng điểm mù này, giúp chị Linh và từng thành viên thấy việc cần xử lý ngay trong ngày mà không đụng tới các việc đã có trong ngân hàng bài (Việc chưa giao, Tỷ lệ xong, Không có việc nào, ngày dạng `11/12/2026`, đổi tên trường, thêm Ánh).

## 2. Các cách hiểu khác đã loại và lý do

1. **Gộp việc hôm nay vào mục `Sắp đến hạn` bằng cách đổi `day(1)` thành `day(0)` trong `upcoming()`**
   - **Lý do loại:** Tiêu đề của mục đó là `Sắp đến hạn (thứ Bảy – thứ Hai):` (mang nghĩa các ngày kế tiếp sau ngày báo cáo), và nếu gộp chung thì người đọc không phân biệt được việc phải làm ngay hôm nay với việc vài ngày nữa mới tới hạn. Ngoài ra cách này làm thay đổi hành vi của hàm `upcoming` hiện có.

2. **Luôn in dòng tiêu đề `Đến hạn hôm nay:` kể cả khi ngày đó không có việc nào đến hạn**
   - **Lý do loại:** Vào các ngày không có việc đến hạn (như thứ Sáu `2026-12-11`), việc in một tiêu đề trống ở cuối báo cáo tạo dòng dư thừa và làm lệch với 12 dòng chuẩn trong `ban_luu.txt`. Chỉ hiển thị mục `Đến hạn hôm nay:` khi `dueToday` có ít nhất 1 việc giúp giữ nguyên hoàn toàn đầu ra cũ cho những ngày không có việc trong ngày.

3. **Chỉ thêm mục `Đến hạn hôm nay:` vào báo cáo chung (`weeklyReport`), bỏ qua báo cáo riêng (`personalReport`)**
   - **Lý do loại:** Mỗi thành viên thường chạy lệnh riêng (`node src/app.js <ngày> <Tên>`) để xem việc của mình; nếu chỉ báo cáo chung có mà báo cáo riêng không có thì cá nhân vẫn bị sót việc đến hạn ngay trong ngày (ví dụ `Nam` vào `2026-12-10`). Dùng chung hàm trợ giúp `todaySection` cho cả hai báo cáo giúp đồng nhất và chỉ tốn thêm vài dòng mã.

## 3. Phạm vi thay đổi trong repo `todo-s1`

- Commit gốc: `73f5642` (`Báo cáo riêng: quá hạn và sắp đến hạn (4/4 test)`)
- Commit hoàn thành: `e8e4a53` (`Thêm mục Đến hạn hôm nay cho báo cáo chung và báo cáo riêng (8/8 test)`)
- Thay đổi trong `src/`: `src/filters.js` (+5/-1 dòng), `src/report.js` (+8/-4 dòng) — tổng cộng 18 dòng (dưới giới hạn 40 dòng).
- Tệp test cũ (`test/filters.test.js`, `test/report.test.js`): giữ nguyên không sửa; bổ sung tệp test mới `test/due_today.test.js`.

## 4. Bảng kết quả chạy từng lệnh trên bản gốc và bản cuối

Chạy `node kiem_chung.js` trên commit gốc `73f5642` (3/7 đạt) và trên commit cuối `e8e4a53` (7/7 đạt):

| Lệnh và mong đợi | Bản gốc | Bản cuối |
|---|---|---|
| `npm test` thoát mã `0`, `# fail 0` | Đạt | Đạt |
| `node src/app.js 2026-12-11` khớp toàn bộ 12 dòng trong `ban_luu.txt` | Đạt | Đạt |
| `node src/app.js 2026-12-11 Nam` có `- Gửi báo cáo tuần · Nam · 09/12` và giữ nguyên đầu ra cũ | Đạt | Đạt |
| `node src/app.js 2026-12-10` có 3 dòng cuối `Đến hạn hôm nay:`, `- Sửa lỗi đăng nhập · Nam · 10/12`, `- Cập nhật thư viện · Chưa giao · 10/12` | Chưa đạt | Đạt |
| `node src/app.js 2026-12-10 Nam` có 2 dòng cuối `Đến hạn hôm nay:` và `- Sửa lỗi đăng nhập · Nam · 10/12` | Chưa đạt | Đạt |
| `node src/app.js 2026-12-14 Bình` có 2 dòng cuối `Đến hạn hôm nay:` và `- Chuẩn bị demo · Bình · 14/12` | Chưa đạt | Đạt |
| `node -e "const {dueToday}=require('./src/filters');const {tasks}=require('./src/tasks');const ids=d=>dueToday(tasks,new Date(d+'T17:00:00')).map(t=>t.id).join(',');console.log(ids('2026-12-07')+'\|'+ids('2026-12-10'));"` in ra `\|T3,T6` | Chưa đạt | Đạt |

