export function formatCurrency(amount, currency = 'IDR') {
  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount)) return currency === 'USD' ? '$0.00' : 'Rp 0';
  
  if (currency === 'USD') {
    return '$' + parsedAmount.toFixed(2);
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(parsedAmount);
}

export function generateNewInvNumber() {
  return 'INV-' + Math.floor(1000 + Math.random() * 9000);
}

export function formatDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  } catch (e) {
    return '-';
  }
}
