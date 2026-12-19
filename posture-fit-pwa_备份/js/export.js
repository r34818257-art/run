// Export workout summary to Calendar (.ics) and Canvas Long Image (.png)

export function downloadCalendarEvent({ day, dayLabel, totalMin, totalSets, kcal, date = new Date() }) {
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (d) =>
    `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

  const start = new Date(date.getTime() - totalMin * 60000);
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//PostureFitPWA//CN',
    'BEGIN:VEVENT',
    `UID:posture-fit-day-${day}-${Date.now()}@local`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(start)}`,
    `DTEND:${fmt(date)}`,
    `SUMMARY:30天体态矫正 · 第${day}天（${dayLabel}）`,
    `DESCRIPTION:完成 ${totalSets} 组，时长 ${totalMin} 分钟，估算消耗 ${kcal} kcal。`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `体态跟练-第${day}天.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function generateSummaryImage({ day, dayLabel, dateStr, durationStr, totalSets, kcal, items }) {
  const width = 780;
  const headerH = 260;
  const rowH = 74;
  const footerH = 88;
  const height = headerH + items.length * rowH + footerH;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Header card
  ctx.fillStyle = '#EBF7ED';
  roundRect(ctx, 36, 36, width - 72, 190, 28);
  ctx.fill();

  ctx.fillStyle = '#38B04A';
  roundRect(ctx, 300, 62, 180, 36, 18);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 20px -apple-system, PingFang SC, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`第 ${day} / 30 天全勤`, width / 2, 87);

  ctx.fillStyle = '#111827';
  ctx.font = '900 36px -apple-system, PingFang SC, sans-serif';
  ctx.fillText(`${dayLabel} · 打卡完成`, width / 2, 142);

  ctx.fillStyle = '#5B6472';
  ctx.font = '600 22px -apple-system, PingFang SC, sans-serif';
  ctx.fillText(`${dateStr}  |  ${durationStr}  |  ${totalSets}组  |  ${kcal} kcal`, width / 2, 190);

  // Rows
  ctx.textAlign = 'left';
  items.forEach((item, idx) => {
    const y = headerH + idx * rowH;
    ctx.fillStyle = '#F4F5F7';
    roundRect(ctx, 36, y, width - 72, 62, 16);
    ctx.fill();

    ctx.fillStyle = '#38B04A';
    ctx.font = 'bold 22px -apple-system, PingFang SC, sans-serif';
    ctx.fillText(`${idx + 1}.`, 58, y + 39);

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 21px -apple-system, PingFang SC, sans-serif';
    const name = item.name.length > 18 ? item.name.slice(0, 18) + '…' : item.name;
    ctx.fillText(name, 102, y + 39);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#38B04A';
    ctx.font = 'bold 20px -apple-system, PingFang SC, sans-serif';
    ctx.fillText(`${item.setsDone}/${item.totalSets}组 ✓`, width - 58, y + 39);
    ctx.textAlign = 'left';
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8C95A4';
  ctx.font = '600 18px -apple-system, PingFang SC, sans-serif';
  ctx.fillText('30天全勤体态矫正与高燃脂跟练 · 每日打卡记录', width / 2, height - 36);

  return canvas.toDataURL('image/png');
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
