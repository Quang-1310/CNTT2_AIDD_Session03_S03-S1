const test = require('node:test');
const assert = require('node:assert');
const { tasks } = require('../src/tasks');
const { dueToday } = require('../src/filters');
const { weeklyReport, personalReport } = require('../src/report');

const ids = r => r.map(t => t.id).join(',');

test('17:00 ngày 10/12: T3, T6 đến hạn hôm nay', () => {
  assert.strictEqual(ids(dueToday(tasks, new Date(2026, 11, 10, 17, 0))), 'T3,T6');
});

test('17:00 ngày 07/12: việc đã xong T4 không tính vào đến hạn hôm nay', () => {
  assert.strictEqual(ids(dueToday(tasks, new Date(2026, 11, 7, 17, 0))), '');
});

test('báo cáo tuần 10/12: hiển thị mục Đến hạn hôm nay ở cuối', () => {
  const lines = weeklyReport(tasks, new Date(2026, 11, 10, 17, 0)).split('\n');
  assert.deepStrictEqual(lines.slice(-3), [
    'Đến hạn hôm nay:',
    '- Sửa lỗi đăng nhập · Nam · 10/12',
    '- Cập nhật thư viện · Chưa giao · 10/12',
  ]);
});

test('báo cáo riêng của Nam ngày 10/12: chỉ hiện việc đến hạn hôm nay của Nam', () => {
  const lines = personalReport(tasks, new Date(2026, 11, 10, 17, 0), 'Nam').split('\n');
  assert.deepStrictEqual(lines.slice(-2), [
    'Đến hạn hôm nay:',
    '- Sửa lỗi đăng nhập · Nam · 10/12',
  ]);
});
