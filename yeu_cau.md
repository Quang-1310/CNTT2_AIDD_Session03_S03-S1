# Yêu cầu: Hiển thị mục "Đến hạn hôm nay" trong báo cáo công việc

## Mục tiêu

Bổ sung mục `Đến hạn hôm nay:` vào cuối báo cáo chung và báo cáo riêng để chị Linh và từng thành viên trong nhóm (`An`, `Bình`, `Hà`, `Nam`) nhìn thấy ngay các công việc phải hoàn thành đúng trong ngày hiện tại, tránh bị sót việc trước khi quá hạn.

- Chỉ tính các việc chưa xong (`done === false`) và có ngày hạn trùng đúng ngày hiện tại (`due === todayLocal(now)`).
- Không tính việc đã xong (`done === true`), việc đã quá hạn (`due < today`), hoặc việc các ngày sau (`due > today`).
- Ở báo cáo chung (`weeklyReport`): hiển thị tất cả việc đến hạn hôm nay của cả nhóm (kể cả việc chưa giao).
- Ở báo cáo riêng (`personalReport`): chỉ hiển thị việc đến hạn hôm nay của đúng người được chọn (`owner === name`).
- Định dạng mỗi dòng việc giữ nguyên theo quy ước hiện hành: `- <tên việc> · <tên người phụ trách hoặc 'Chưa giao'> · <DD/MM>`.
- Chỉ in mục `Đến hạn hôm nay:` khi có ít nhất 1 việc thỏa điều kiện; nếu không có việc nào đến hạn trong ngày thì không in thêm tiêu đề trống ở cuối báo cáo.

## Bối cảnh

- Ứng dụng Todo CLI chạy bằng lệnh `node src/app.js [YYYY-MM-DD] [Tên]`, dùng dữ liệu trong `src/tasks.js` và danh sách nhóm trong `src/team.js`.
- Hiện tại `src/filters.js` định nghĩa `overdue(tasks, now)` lọc `t.due < today`, còn `src/report.js` định nghĩa `upcoming(tasks, now, days)` lọc `t.due >= day(1) && t.due <= day(days)`. Khoảng hở này khiến những việc đến hạn đúng ngày đang xem (ví dụ `T3` và `T6` vào ngày `2026-12-10`) không xuất hiện ở bất kỳ mục nào trong báo cáo.
- Đầu ra chuẩn của lệnh `node src/app.js 2026-12-11` đã được lưu trong `ban_luu.txt` (12 dòng).

## Ràng buộc

- Chỉ sửa mã nguồn trong `src/filters.js` và `src/report.js`; không sửa `src/app.js`, `src/tasks.js`, `src/team.js`, `package.json`.
- Tổng số dòng thay đổi (thêm và bớt) trong thư mục `src/` không vượt quá 40 dòng.
- Không sửa các tệp test cũ (`test/filters.test.js`, `test/report.test.js`).
- Giữ nguyên cấu trúc, thứ tự, cách tính và định dạng của toàn bộ các dòng cũ trong cả báo cáo chung (`weeklyReport`) lẫn báo cáo riêng (`personalReport`).

## Tiêu chí hoàn thành

1. `node src/app.js 2026-12-10`: giữ nguyên 11 dòng đầu như trước, 3 dòng cuối lần lượt là:
   - `Đến hạn hôm nay:`
   - `- Sửa lỗi đăng nhập · Nam · 10/12`
   - `- Cập nhật thư viện · Chưa giao · 10/12`
2. `node src/app.js 2026-12-10 Nam`: giữ nguyên các dòng cũ của Nam, 2 dòng cuối là `Đến hạn hôm nay:` và `- Sửa lỗi đăng nhập · Nam · 10/12`.
3. `node src/app.js 2026-12-14 Bình`: 2 dòng cuối là `Đến hạn hôm nay:` và `- Chuẩn bị demo · Bình · 14/12`.
4. `dueToday(tasks, now)` trong `src/filters.js`:
   - Với `new Date('2026-12-07T17:00:00')` trả về mảng rỗng `[]` (không lấy việc `T4` đã `done: true`).
   - Với `new Date('2026-12-10T17:00:00')` trả về các việc có `id` là `T3,T6`.
5. `node src/app.js 2026-12-11`: đầu ra khớp từng dòng với 12 dòng trong `ban_luu.txt` (không in mục `Đến hạn hôm nay:` vì ngày `2026-12-11` không có việc đến hạn).
6. `node src/app.js 2026-12-11 Nam`: giữ nguyên hành vi cũ, có `- Gửi báo cáo tuần · Nam · 09/12` và `- Sửa lỗi đăng nhập · Nam · 10/12`.
7. `npm test`: mã thoát `0`, `# fail 0` (mọi test cũ và test mới đều qua).

