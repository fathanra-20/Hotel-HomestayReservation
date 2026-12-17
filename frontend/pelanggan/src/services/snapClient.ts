export interface SnapCallbacks {
  onSuccess: () => void;
  onPending: () => void;
  onError: () => void;
  onClose: () => void;
}

export interface SnapApi {
  pay: (token: string, callbacks: SnapCallbacks) => void;
}

export interface SnapCheckoutPayload {
  gateway?: string;
  order_id?: string | null;
  snap_token?: string | null;
  redirect_url?: string | null;
}

export interface ValidatedSnapCheckout {
  gateway: 'midtrans';
  order_id: string;
  snap_token: string;
  redirect_url?: string | null;
}

export function normalizeSnapCheckoutIntent(
  checkout: SnapCheckoutPayload | null | undefined,
): ValidatedSnapCheckout | null {
  if (!checkout || checkout.gateway !== 'midtrans') {
    return null;
  }

  const orderId = typeof checkout.order_id === 'string' ? checkout.order_id.trim() : '';
  const snapToken = typeof checkout.snap_token === 'string' ? checkout.snap_token.trim() : '';

  if (!orderId || !snapToken) {
    return null;
  }

  return {
    gateway: 'midtrans',
    order_id: orderId,
    snap_token: snapToken,
    redirect_url: checkout.redirect_url ?? null,
  };
}

export function invokeSnapPay(snap: SnapApi, token: string, callbacks: SnapCallbacks): void {
  if (!token.trim()) {
    throw new Error('Snap token kosong.');
  }

  snap.pay(token, {
    onSuccess: () => callbacks.onSuccess(),
    onPending: () => callbacks.onPending(),
    onError: () => callbacks.onError(),
    onClose: () => callbacks.onClose(),
  });
}
