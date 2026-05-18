/* ── Dashboard JS ────────────────────────────── */

// ── Vendor order status update ───────────────────────────────────────────────
document.addEventListener('change', async e => {
  const sel = e.target.closest('[data-order-status]');
  if (!sel) return;
  const orderId = sel.dataset.orderStatus;
  const res = await fetch(`/vendor/orders/${orderId}/status`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: sel.value })
  });
  const data = await res.json();
  if (data.success) {
    const badge = sel.closest('tr')?.querySelector('.order-status-badge');
    if (badge) { badge.className = `order-status-badge status-${data.status}`; badge.textContent = data.status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()); }
    showDashToast('Order status updated!', 'success');
  }
});

// ── Vendor toggle availability ───────────────────────────────────────────────
const availToggle = document.getElementById('availToggle');
if (availToggle) {
  availToggle.addEventListener('click', async () => {
    const res = await fetch('/delivery/toggle-availability', { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      availToggle.dataset.available = data.isAvailable.toString();
      availToggle.querySelector('.avail-text').textContent = data.isAvailable ? 'Available' : 'Offline';
    }
  });
}

// ── Admin vendor approve ─────────────────────────────────────────────────────
document.addEventListener('click', async e => {
  const toggleBtn = e.target.closest('[data-vendor-toggle]');
  if (!toggleBtn) return;
  const vendorId = toggleBtn.dataset.vendorToggle;
  const res = await fetch(`/admin/vendors/${vendorId}/toggle`, { method: 'PUT' });
  const data = await res.json();
  if (data.success) {
    toggleBtn.closest('tr')?.querySelector('.vendor-status')?.classList.toggle('active', data.isActive);
    showDashToast(data.isActive ? 'Vendor activated' : 'Vendor deactivated', 'success');
  }
});

// ── Image preview for product form ───────────────────────────────────────────
const imgInput = document.getElementById('productImages');
const imgPreviewGrid = document.getElementById('imgPreviewGrid');
if (imgInput && imgPreviewGrid) {
  imgInput.addEventListener('change', () => {
    imgPreviewGrid.innerHTML = '';
    Array.from(imgInput.files).slice(0, 5).forEach(file => {
      const reader = new FileReader();
      reader.onload = e => {
        const div = document.createElement('div');
        div.className = 'img-preview-item';
        div.innerHTML = `<img src="${e.target.result}" alt="">`;
        imgPreviewGrid.appendChild(div);
      };
      reader.readAsDataURL(file);
    });
  });
  document.getElementById('uploadZone')?.addEventListener('click', () => imgInput.click());
  document.getElementById('uploadZone')?.addEventListener('dragover', e => { e.preventDefault(); e.currentTarget.style.borderColor = 'var(--saffron)'; });
  document.getElementById('uploadZone')?.addEventListener('drop', e => {
    e.preventDefault();
    imgInput.files = e.dataTransfer.files;
    imgInput.dispatchEvent(new Event('change'));
  });
}

// ── Simple revenue chart using vanilla canvas ────────────────────────────────
const chartCanvas = document.getElementById('revenueChart');
if (chartCanvas && window.revenueData) {
  const ctx = chartCanvas.getContext('2d');
  const data = window.revenueData.reverse();
  const labels = data.map(d => d._id.slice(5));
  const values = data.map(d => d.total);
  const max = Math.max(...values, 1);
  const W = chartCanvas.width = chartCanvas.offsetWidth * devicePixelRatio;
  const H = chartCanvas.height = 200 * devicePixelRatio;
  chartCanvas.style.width = '100%'; chartCanvas.style.height = '200px';
  ctx.scale(devicePixelRatio, devicePixelRatio);
  const cw = chartCanvas.offsetWidth, ch = 200, pad = 40;
  const barW = (cw - pad * 2) / (data.length || 1) * 0.6;
  const gap = (cw - pad * 2) / (data.length || 1);
  // Grid
  ctx.strokeStyle = '#e8e8f0'; ctx.lineWidth = 1;
  [0.25, 0.5, 0.75, 1].forEach(r => {
    const y = ch - pad - (ch - pad * 2) * r;
    ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(cw - pad, y); ctx.stroke();
    ctx.fillStyle = '#6b6b80'; ctx.font = '11px DM Sans, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('₹' + Math.round(max * r / 100) * 100, pad - 6, y + 4);
  });
  // Bars
  values.forEach((v, i) => {
    const x = pad + gap * i + gap * 0.2;
    const barH = ((v / max) * (ch - pad * 2)) || 2;
    const y = ch - pad - barH;
    const grd = ctx.createLinearGradient(0, y, 0, ch - pad);
    grd.addColorStop(0, '#FF6B35'); grd.addColorStop(1, '#ffb899');
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.roundRect(x, y, barW, barH, 4); ctx.fill();
    ctx.fillStyle = '#1a1a2e'; ctx.font = '11px DM Sans, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(labels[i], x + barW / 2, ch - pad + 16);
  });
}

function showDashToast(msg, type) {
  const t = document.createElement('div');
  t.className = `flash flash-${type === 'success' ? 'success' : 'error'}`;
  t.style.cssText = 'position:fixed;bottom:24px;right:24px;top:auto;z-index:9999;';
  t.innerHTML = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}
