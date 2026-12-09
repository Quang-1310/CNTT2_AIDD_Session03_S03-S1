'use strict';
const path = require('path');
const { spawnSync } = require('child_process');

function chuanRa(arg1, arg2) {
  if (typeof arg1 === 'string') {
    return { out: arg1.replace(/\r\n/g, '\n'), code: arg2 ?? 0 };
  }
  if (arg1 && typeof arg1 === 'object') {
    const out = String(arg1.out ?? arg1.ra ?? arg1.stdout ?? '').replace(/\r\n/g, '\n');
    const code = arg1.ma ?? arg1.code ?? arg1.status ?? 0;
    return { out, code };
  }
  return { out: '', code: 1 };
}

function dong(out) {
  return out.replace(/\n+$/, '').split('\n');
}

const BAN_LUU_12_DONG = [
  'Báo cáo tuần đến 11/12/2026',
  'Tổng số việc: 7',
  'Đã xong: 1',
  'Quá hạn: 4',
  'Việc trễ theo người:',
  '- Nam: 2',
  '- An: 1',
  '- Bình: 0',
  '- Hà: 0',
  '- Chưa giao: 1',
  'Sắp đến hạn (thứ Bảy – thứ Hai):',
  '- Chuẩn bị demo · Bình · 14/12',
];

const checks = [
  {
    name: 'npm test: mọi test đều qua (# fail 0)',
    cmd: 'npm test',
    check: (arg1, arg2) => {
      const { out, code } = chuanRa(arg1, arg2);
      return code === 0 && /(?:#|ℹ)\s*fail\s+0\b/.test(out) && /(?:#|ℹ)\s*pass\s+[1-9]\d*/.test(out);
    },
  },
  {
    name: 'lệnh cũ: node src/app.js 2026-12-11 khớp 12 dòng ban_luu.txt',
    cmd: 'node src/app.js 2026-12-11',
    check: (arg1, arg2) => {
      const { out, code } = chuanRa(arg1, arg2);
      const lines = dong(out);
      return code === 0 && lines.length === BAN_LUU_12_DONG.length &&
        BAN_LUU_12_DONG.every((d, i) => lines[i] === d);
    },
  },
  {
    name: 'lệnh cũ: node src/app.js 2026-12-11 Nam giữ nguyên đầu ra cũ',
    cmd: 'node src/app.js 2026-12-11 Nam',
    check: (arg1, arg2) => {
      const { out, code } = chuanRa(arg1, arg2);
      return code === 0 &&
        out.includes('Báo cáo tuần của Nam đến 11/12/2026') &&
        out.includes('Quá hạn: 2') &&
        out.includes('- Gửi báo cáo tuần · Nam · 09/12') &&
        out.includes('- Sửa lỗi đăng nhập · Nam · 10/12') &&
        !out.includes('Đến hạn hôm nay:');
    },
  },
  {
    name: 'mới: báo cáo chung ngày 2026-12-10 có mục Đến hạn hôm nay (T3, T6)',
    cmd: 'node src/app.js 2026-12-10',
    check: (arg1, arg2) => {
      const { out, code } = chuanRa(arg1, arg2);
      const lines = dong(out);
      return code === 0 &&
        out.includes('Quá hạn: 2') &&
        lines.slice(-3).join('\n') === [
          'Đến hạn hôm nay:',
          '- Sửa lỗi đăng nhập · Nam · 10/12',
          '- Cập nhật thư viện · Chưa giao · 10/12',
        ].join('\n');
    },
  },
  {
    name: 'mới: báo cáo riêng Nam ngày 2026-12-10 có mục Đến hạn hôm nay (chỉ T3)',
    cmd: 'node src/app.js 2026-12-10 Nam',
    check: (arg1, arg2) => {
      const { out, code } = chuanRa(arg1, arg2);
      const lines = dong(out);
      return code === 0 &&
        out.includes('- Gửi báo cáo tuần · Nam · 09/12') &&
        !out.includes('Cập nhật thư viện') &&
        lines.slice(-2).join('\n') === [
          'Đến hạn hôm nay:',
          '- Sửa lỗi đăng nhập · Nam · 10/12',
        ].join('\n');
    },
  },
  {
    name: 'mới: báo cáo riêng Bình ngày 2026-12-14 có mục Đến hạn hôm nay (T5)',
    cmd: 'node src/app.js 2026-12-14 Bình',
    check: (arg1, arg2) => {
      const { out, code } = chuanRa(arg1, arg2);
      const lines = dong(out);
      return code === 0 &&
        lines.slice(-2).join('\n') === [
          'Đến hạn hôm nay:',
          '- Chuẩn bị demo · Bình · 14/12',
        ].join('\n');
    },
  },
  {
    name: 'mới: dueToday loại việc đã xong (2026-12-07) và lấy đúng T3,T6 (2026-12-10)',
    cmd: 'node -e "const {dueToday}=require(\'./src/filters\');const {tasks}=require(\'./src/tasks\');const ids=d=>dueToday(tasks,new Date(d+\'T17:00:00\')).map(t=>t.id).join(\',\');console.log(ids(\'2026-12-07\')+\'|\'+ids(\'2026-12-10\'));"',
    check: (arg1, arg2) => {
      const { out, code } = chuanRa(arg1, arg2);
      return code === 0 && out.trim() === '|T3,T6';
    },
  },
];

if (require.main === module) {
  const repoDir = path.resolve(process.argv[2] || path.join(__dirname, 'todo-s1'));
  let passed = 0;
  for (const c of checks) {
    const r = spawnSync(c.cmd, {
      cwd: repoDir,
      shell: true,
      encoding: 'utf8',
      timeout: 30000,
      env: { ...process.env, LC_ALL: 'C.UTF-8', NO_COLOR: '1', FORCE_COLOR: '0' },
    });
    const out = (r.stdout || '') + (r.stderr || '');
    let ok = false;
    try {
      ok = Boolean(c.check(out, r.status));
    } catch (e) {
      ok = false;
    }
    if (ok) passed++;
    console.log(`${ok ? 'Đạt     ' : 'Chưa đạt'} | ${c.name}`);
  }
  console.log(`Kết quả: ${passed}/${checks.length} lệnh đạt`);
  process.exit(passed === checks.length ? 0 : 1);
}

module.exports = { checks };

