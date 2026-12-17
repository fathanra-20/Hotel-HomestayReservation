export function paymentMethodToCode(label: string): string {
  const value = String(label || '').toLowerCase();
  if (value.includes('resepsionis') || value === 'tunai') return 'tunai';
  if (value.includes('qris')) return 'qris';
  if (value.includes('kartu') || value.includes('card')) return 'card';
  if (value.includes('mandiri')) return 'mandiri_bill';
  if (value.includes('bni')) return 'bni_va';
  if (value.includes('bri')) return 'bri_va';
  if (value.includes('bca')) return 'bca_va';
  if (value.includes('virtual') || value.includes('transfer')) return 'transfer';
  return 'transfer';
}

export function paymentMethodLabel(code: string): string {
  switch (String(code || '').toLowerCase()) {
    case 'tunai':
      return 'Bayar di Resepsionis';
    case 'transfer':
      return 'Virtual Account';
    case 'bca_va':
      return 'Virtual Account BCA';
    case 'mandiri_bill':
      return 'Virtual Account Mandiri';
    case 'bni_va':
      return 'Virtual Account BNI';
    case 'bri_va':
      return 'Virtual Account BRI';
    case 'qris':
      return 'QRIS & Dompet Digital';
    case 'card':
    case 'kartu':
      return 'Kartu Kredit / Debit';
    default:
      return code || 'Virtual Account';
  }
}
