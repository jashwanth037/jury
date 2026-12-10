// --- STATE MANAGEMENT ---
let currentAmount = 1.00;
let lightboxReturnFocus = null;
let celebrationReturnFocus = null;
const photos = [
  {
    url: '/assets/gateway_pc_checkout.png?v=2',
    badge: 'Desktop checkout',
    title: 'Desktop checkout',
    desc: 'JURY desktop checkout showing a payment QR and order details.'
  },
  {
    url: '/assets/gateway_mobile_checkout.png?v=2',
    badge: 'Mobile checkout',
    title: 'Mobile checkout',
    desc: 'Responsive mobile checkout with UPI app handoff.'
  },
  {
    url: '/assets/gateway_merchant_operations.png?v=2',
    badge: 'Merchant operations',
    title: 'Merchant operations',
    desc: 'Merchant operations view with queue and observer status.'
  },
  {
    url: '/assets/gateway_developer_dark_hub.png?v=2',
    badge: 'Developer control center',
    title: 'Developer control center',
    desc: 'Service supervisor and local development status.'
  },
  {
    url: '/assets/gateway_whitelabel_customizer.png?v=2',
    badge: 'Branding options',
    title: 'Branding options',
    desc: 'Merchant branding and checkout customization view.'
  }
];
let currentPhotoIndex = 0;

// --- GALLERY CONTROLLER ---
function switchGalleryPhoto(index, url, title, desc) {
  currentPhotoIndex = index;
  const mainImg = document.getElementById('mainGalleryImg');
  const badgeText = document.getElementById('galleryBadgeText');

  if (mainImg) {
    mainImg.style.opacity = '0.3';
    mainImg.src = url;
    mainImg.alt = desc || title || 'JURY interface screenshot';
    setTimeout(() => { mainImg.style.opacity = '1'; }, 100);
  }
  if (badgeText) badgeText.textContent = title;

  // Update thumbnails active state
  document.querySelectorAll('.thumb-card').forEach((el, i) => {
    el.classList.toggle('active', i === index);
    el.setAttribute('aria-pressed', String(i === index));
  });
}

function openLightbox() {
  const modal = document.getElementById('lightboxModal');
  const img = document.getElementById('lightboxImg');
  if (modal && img) {
    lightboxReturnFocus = document.activeElement;
    img.src = photos[currentPhotoIndex].url;
    img.alt = document.getElementById('mainGalleryImg')?.alt || photos[currentPhotoIndex].desc;
    modal.classList.add('active');
    modal.querySelector('.lightbox-close-btn')?.focus();
  }
}

function closeLightbox() {
  const modal = document.getElementById('lightboxModal');
  if (!modal?.classList.contains('active')) return;
  modal.classList.remove('active');
  const returnFocus = lightboxReturnFocus;
  lightboxReturnFocus = null;
  if (returnFocus?.isConnected && typeof returnFocus.focus === 'function') returnFocus.focus();
}

// --- AMOUNT MODIFIER & BUY BOX ---
function selectAmount(amt, chipEl) {
  currentAmount = Number(amt);
  updateAmountUI();

  document.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
  if (chipEl) chipEl.classList.add('active');
  const customInput = document.getElementById('customAmountInput');
  if (customInput) customInput.value = currentAmount.toFixed(2);
}

function handleCustomAmountInput(val) {
  const num = parseFloat(val);
  if (!isNaN(num) && num >= 1) {
    currentAmount = num;
    updateAmountUI();
  }
  // Unset active chips if not exact match
  document.querySelectorAll('.chip-btn').forEach(b => {
    const chipVal = parseFloat(b.innerText.replace(/[^0-9.]/g, ''));
    b.classList.toggle('active', chipVal === currentAmount);
  });
}

function updateAmountUI() {
  const formatted = '₹' + currentAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const dispEl = document.getElementById('displayPrice');
  const btnDisp = document.getElementById('btnAmountDisplay');
  if (dispEl) dispEl.textContent = formatted;
  if (btnDisp) btnDisp.textContent = formatted;
}

// --- PURCHASE INITIATION (Using Official Universal Jury Integration) ---
async function startGatewayPurchase() {
  const btn = document.getElementById('btnInitiateCheckout');
  const oldHtml = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span>⏳ Preparing Gateway Session...</span>';

  try {
    const orderId = `COIN-ORD-${Date.now()}`;
    btn.setAttribute('data-amount', currentAmount.toFixed(2));
    btn.setAttribute('data-order-id', orderId);

    // 1. Create order on store backend via JuryPaymentClient
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        price: currentAmount,
        productName: 'JURY Enterprise Gateway Suite',
        coins: Math.round(currentAmount)
      })
    });

    const data = await res.json();
    if (!res.ok || !data.checkoutUrl) {
      alert(data.error || 'Failed to initiate checkout session.');
      btn.disabled = false;
      btn.innerHTML = oldHtml;
      return;
    }

    // 2. Launch checkout modal using official Jury.pay() SDK
    window.Jury.pay({
      checkoutUrl: data.checkoutUrl,
      order_id: data.orderId,
      amount: currentAmount,
      currency: 'INR',
      name: 'JURY Store',
      description: 'JURY Enterprise Suite Top-Up',
      successUrl: `/order-success?order_id=${encodeURIComponent(data.orderId)}&amount=${encodeURIComponent(currentAmount)}`,
      failedUrl: `/order-failed?order_id=${encodeURIComponent(data.orderId)}`,
      suspiciousUrl: `/order-suspicious?order_id=${encodeURIComponent(data.orderId)}`,
      expiredUrl: `/order-expired?order_id=${encodeURIComponent(data.orderId)}`,
      cancelledUrl: `/order-cancelled?order_id=${encodeURIComponent(data.orderId)}`,
      handler: function(paymentResponse) {
        btn.disabled = false;
        btn.innerHTML = oldHtml;
        showCelebrationModal(data.orderId, paymentResponse.utr || paymentResponse.paymentId || data.paymentId, currentAmount);
      },
      onClose: function() {
        btn.disabled = false;
        btn.innerHTML = oldHtml;
      }
    });
  } catch (err) {
    alert('Error launching JURY Gateway: ' + err.message);
    btn.disabled = false;
    btn.innerHTML = oldHtml;
  }
}

// --- OFFICIAL BROWSER PAYMENT EVENT LISTENERS ---
window.addEventListener('jury:payment:success', function(e) {
  console.log('[JURY Event] jury:payment:success', e.detail);
  const res = e.detail;
  fetch('/api/verify-payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      orderId: res.order_id,
      amount: res.amount_received || currentAmount,
      coins: Math.round(res.amount_received || currentAmount),
      paymentId: res.utr || res.order_id
    })
  }).then(r => r.json()).then(d => {
    if (d.coins !== undefined) {
      const el = document.getElementById('topWalletBalance');
      if (el) el.textContent = d.coins;
    }
  }).catch(() => {});
});

window.addEventListener('jury:payment:failed', function(e) {
  console.warn('[JURY Event] jury:payment:failed', e.detail);
});

window.addEventListener('jury:payment:suspicious', function(e) {
  console.warn('[JURY Event] jury:payment:suspicious', e.detail);
});

window.addEventListener('jury:payment:expired', function(e) {
  console.warn('[JURY Event] jury:payment:expired', e.detail);
});

window.addEventListener('jury:payment:cancelled', function(e) {
  console.log('[JURY Event] jury:payment:cancelled', e.detail);
});

function showCelebrationModal(orderId, paymentId, amount) {
  const modal = document.getElementById('celebrationModal');
  const elOrder = document.getElementById('receiptOrderId');
  const elPayment = document.getElementById('receiptPaymentId');
  const elAmount = document.getElementById('receiptAmountPaid');

  if (elOrder) elOrder.textContent = orderId || 'JURY-ORD-LIVE';
  if (elPayment) elPayment.textContent = paymentId || 'reference-unavailable';
  if (elAmount) elAmount.textContent = '₹' + Number(amount).toFixed(2);
  if (modal) {
    celebrationReturnFocus = document.activeElement;
    modal.classList.add('active');
    modal.querySelector('.receipt-wallet-link')?.focus();
  }
}

function closeCelebrationModal() {
  const modal = document.getElementById('celebrationModal');
  if (!modal?.classList.contains('active')) return;
  modal.classList.remove('active');
  const returnFocus = celebrationReturnFocus;
  celebrationReturnFocus = null;
  if (returnFocus?.isConnected && typeof returnFocus.focus === 'function') returnFocus.focus();
}

// Keep keyboard focus within whichever dialog is currently visible.
window.addEventListener('keydown', event => {
  const modal = document.querySelector('#celebrationModal.active, #lightboxModal.active');
  if (!modal) return;

  if (event.key === 'Escape') {
    if (modal.id === 'celebrationModal') closeCelebrationModal();
    else closeLightbox();
    event.preventDefault();
    return;
  }

  if (event.key !== 'Tab') return;
  const focusable = [...modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])')];
  if (!focusable.length) {
    event.preventDefault();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!modal.contains(document.activeElement)) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

// Initialize UI on load
document.addEventListener('DOMContentLoaded', () => {
  updateAmountUI();
});
if (document.readyState === 'interactive' || document.readyState === 'complete') {
  updateAmountUI();
}
