/* ═══════════════════════════════════════
   FRESHBASKET — MAIN FRONTEND JS
═══════════════════════════════════════ */

// ── Search autocomplete ──────────────────────────────────────────────────────
const searchInput = document.getElementById('searchInput');
const suggestions = document.getElementById('searchSuggestions');
let debounceTimer;

if (searchInput && suggestions) {
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const q = searchInput.value.trim();
    if (q.length < 2) { suggestions.classList.remove('open'); return; }
    debounceTimer = setTimeout(async () => {
      const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (!data.length) { suggestions.classList.remove('open'); return; }
      suggestions.innerHTML = data.map(p => `
        <a href="/store/${p.vendor}#${p._id}" class="suggestion-item">
          <img class="suggestion-img" src="${p.thumbnail || '/images/product-placeholder.png'}" onerror="this.src='/images/product-placeholder.png'" alt="">
          <div>
            <div class="suggestion-name">${p.name}</div>
            <div class="suggestion-cat">${p.category}</div>
          </div>
        </a>`).join('');
      suggestions.classList.add('open');
    }, 300);
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('.nav-search')) suggestions.classList.remove('open');
  });
}

// ── Add to Cart ──────────────────────────────────────────────────────────────
document.addEventListener('click', async e => {
  const addBtn = e.target.closest('[data-add-cart]');
  if (!addBtn) return;
  e.preventDefault();
  const productId = addBtn.dataset.addCart;
  const btn = addBtn;
  btn.disabled = true;
  try {
    const res = await fetch('/customer/cart/add', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity: 1 })
    });
    const data = await res.json();
    if (data.success) {
      // Update badge
      document.querySelectorAll('.cart-badge').forEach(b => { b.textContent = data.cartCount; b.style.display = 'flex'; });
      // Animate button
      btn.innerHTML = '<i class="fa fa-check"></i>';
      btn.style.background = 'var(--green)';
      setTimeout(() => { btn.innerHTML = '<i class="fa fa-plus"></i>'; btn.style.background = ''; btn.disabled = false; }, 1200);
      showToast('Added to cart!', 'success');
    } else {
      showToast(data.message || 'Error adding to cart', 'error');
      btn.disabled = false;
    }
  } catch { btn.disabled = false; showToast('Error. Please try again.', 'error'); }
});

// ── Wishlist toggle ──────────────────────────────────────────────────────────
document.addEventListener('click', async e => {
  const wishBtn = e.target.closest('[data-wishlist]');
  if (!wishBtn) return;
  e.preventDefault();
  const productId = wishBtn.dataset.wishlist;
  try {
    const res = await fetch('/api/wishlist/toggle', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId })
    });
    const data = await res.json();
    if (data.success) {
      wishBtn.classList.toggle('active', data.added);
      wishBtn.querySelector('i').style.color = data.added ? 'var(--red)' : '';
      showToast(data.added ? '♥ Added to wishlist' : 'Removed from wishlist', data.added ? 'success' : 'info');
    }
  } catch { showToast('Please login to save wishlist', 'error'); }
});

// ── Coupon validation ────────────────────────────────────────────────────────
const couponBtn = document.getElementById('applyCoupon');
if (couponBtn) {
  couponBtn.addEventListener('click', async () => {
    const code = document.getElementById('couponInput')?.value?.trim();
    const subtotal = document.getElementById('subtotalVal')?.dataset?.value;
    if (!code) return;
    couponBtn.textContent = 'Checking…';
    const res = await fetch('/api/coupon/validate', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, subtotal })
    });
    const data = await res.json();
    couponBtn.textContent = 'Apply';
    const msgEl = document.getElementById('couponMsg');
    if (data.success) {
      if (msgEl) { msgEl.textContent = `✓ ${data.description || 'Coupon applied!'} — ₹${data.discount} off`; msgEl.style.color = 'var(--green)'; }
      const discountRow = document.getElementById('discountRow');
      if (discountRow) { discountRow.textContent = `-₹${data.discount}`; discountRow.style.color = 'var(--green)'; }
      // Update total
      const totalEl = document.getElementById('totalVal');
      const subtotalNum = parseFloat(subtotal);
      if (totalEl) {
        const delivery = parseFloat(document.getElementById('deliveryFeeVal')?.dataset?.value || 0);
        const tax = parseFloat(document.getElementById('taxVal')?.dataset?.value || 0);
        totalEl.textContent = `₹${Math.round(subtotalNum + delivery - data.discount + tax)}`;
      }
      document.getElementById('couponCodeHidden').value = code;
    } else {
      if (msgEl) { msgEl.textContent = data.message; msgEl.style.color = 'var(--red)'; }
    }
  });
}

// ── Order tracking auto-refresh ──────────────────────────────────────────────
const trackingContainer = document.getElementById('orderTracking');
if (trackingContainer) {
  const orderId = trackingContainer.dataset.orderId;
  const statusMap = {
    pending: 0, confirmed: 1, preparing: 2, ready: 3, picked_up: 4, delivered: 5, cancelled: -1
  };
  const poll = async () => {
    const res = await fetch(`/api/order/${orderId}/status`);
    const data = await res.json();
    if (!data.success) return;
    const steps = document.querySelectorAll('.tracking-step');
    const currentIdx = statusMap[data.order.status] ?? 0;
    steps.forEach((step, i) => {
      step.classList.remove('done', 'active');
      if (i < currentIdx) step.classList.add('done');
      else if (i === currentIdx) step.classList.add('active');
    });
    const statusBadge = document.getElementById('currentStatusBadge');
    if (statusBadge) {
      statusBadge.className = `order-status-badge status-${data.order.status}`;
      statusBadge.textContent = data.order.status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    }
    if (!['delivered', 'cancelled'].includes(data.order.status)) {
      setTimeout(poll, 15000);
    }
  };
  poll();
}

// ── Cart quantity update ─────────────────────────────────────────────────────
document.addEventListener('click', async e => {
  const btn = e.target.closest('[data-qty-update]');
  if (!btn) return;
  const productId = btn.dataset.productId;
  const action = btn.dataset.qtyUpdate;
  const qtyEl = btn.parentElement.querySelector('.qty-num');
  let current = parseInt(qtyEl?.textContent || 1);
  const newQty = action === 'inc' ? current + 1 : Math.max(0, current - 1);
  const res = await fetch('/customer/cart/update', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, quantity: newQty })
  });
  const data = await res.json();
  if (data.success) {
    if (newQty === 0) { btn.closest('.cart-item')?.remove(); }
    else if (qtyEl) qtyEl.textContent = newQty;
    updateCartSummary();
  }
});

function updateCartSummary() {
  let subtotal = 0;
  document.querySelectorAll('.cart-item').forEach(item => {
    const price = parseFloat(item.dataset.price || 0);
    const qty = parseInt(item.querySelector('.qty-num')?.textContent || 0);
    subtotal += price * qty;
    const lineTotal = item.querySelector('.cart-item-total');
    if (lineTotal) lineTotal.textContent = `₹${Math.round(price * qty)}`;
  });
  const subtotalEl = document.getElementById('cartSubtotal');
  if (subtotalEl) subtotalEl.textContent = `₹${Math.round(subtotal)}`;
}

// ── Toast notifications ──────────────────────────────────────────────────────
function showToast(message, type = 'info') {
  const existing = document.querySelector('.toast-notification');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = `flash flash-${type === 'success' ? 'success' : 'error'} toast-notification`;
  toast.style.cssText = 'position:fixed;bottom:24px;right:24px;top:auto;animation:slideIn 0.3s ease;z-index:9999;';
  toast.innerHTML = `<i class="fa fa-${type === 'success' ? 'circle-check' : 'circle-xmark'}"></i> ${message}`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ── Role switcher on register ────────────────────────────────────────────────
document.querySelectorAll('input[name="role"]').forEach(radio => {
  radio.addEventListener('change', () => {
    const vendorExtra = document.getElementById('vendorExtra');
    if (vendorExtra) vendorExtra.classList.toggle('show', radio.value === 'vendor');
  });
});

// ── Flash auto-dismiss ───────────────────────────────────────────────────────
setTimeout(() => { document.querySelectorAll('.flash').forEach(f => f.remove()); }, 4500);
