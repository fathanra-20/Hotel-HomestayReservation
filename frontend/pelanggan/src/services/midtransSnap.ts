import { apiRequest } from './api';
import { invokeSnapPay, type SnapApi } from './snapClient';

export interface SnapCheckoutIntent {
  gateway: 'midtrans';
  order_id: string;
  snap_token: string;
  redirect_url?: string | null;
}

export type CustomerPaymentState = 'pending' | 'paid' | 'failed' | 'cancelled' | 'expired';

export interface CanonicalPaymentSnapshot {
  payment_status: CustomerPaymentState;
  reservation_status: string;
  order_id: string;
}

interface MidtransPublicConfig {
  enabled: boolean;
  environment: 'sandbox' | 'production';
  client_key: string | null;
  snap_url: string;
}

interface WindowWithSnap extends Window {
  snap?: SnapApi;
}

interface PaymentStatusResponse {
  data: {
    order_id: string;
    payment: { status: string };
    reservation: { status: string };
  };
}

const SCRIPT_ID = 'midtrans-snap-js';
let loadingScript: Promise<SnapApi> | null = null;

function windowWithSnap(): WindowWithSnap {
  return window as WindowWithSnap;
}

export async function loadMidtransSnap(): Promise<SnapApi> {
  const config = await apiRequest<{ data: MidtransPublicConfig }>('/payments/midtrans/config');
  const publicConfig = config.data;

  if (!publicConfig?.enabled || !publicConfig.client_key || !publicConfig.snap_url) {
    throw new Error('Pembayaran Midtrans belum dikonfigurasi untuk environment ini.');
  }

  if (windowWithSnap().snap) return windowWithSnap().snap as SnapApi;
  if (loadingScript) return loadingScript;

  loadingScript = new Promise<SnapApi>((resolve, reject) => {
    let existing = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (existing?.dataset.loadState === 'error') {
      existing.remove();
      existing = null;
    }
    if (existing?.dataset.loadState === 'loaded') {
      const snap = windowWithSnap().snap;
      if (snap) resolve(snap);
      else reject(new Error('Snap JS termuat tetapi API pembayaran tidak tersedia.'));
      return;
    }

    const script = existing ?? document.createElement('script');
    const onLoad = () => {
      script.dataset.loadState = 'loaded';
      const snap = windowWithSnap().snap;
      if (snap) resolve(snap);
      else reject(new Error('Snap JS termuat tetapi API pembayaran tidak tersedia.'));
    };
    const onError = () => {
      script.dataset.loadState = 'error';
      reject(new Error('Gagal memuat Snap JS Midtrans.'));
    };

    script.addEventListener('load', onLoad, { once: true });
    script.addEventListener('error', onError, { once: true });

    if (!existing) {
      script.id = SCRIPT_ID;
      script.async = true;
      script.src = publicConfig.snap_url;
      script.dataset.clientKey = publicConfig.client_key ?? undefined;
      document.head.appendChild(script);
    } else if (windowWithSnap().snap) {
      resolve(windowWithSnap().snap as SnapApi);
    }
  });

  try {
    return await loadingScript;
  } finally {
    loadingScript = null;
  }
}

function stateFromBackend(paymentStatus: string, reservationStatus: string): CustomerPaymentState {
  if (paymentStatus === 'paid') return 'paid';
  if (paymentStatus === 'expired') return 'expired';
  if (paymentStatus === 'failed') return 'failed';
  if (paymentStatus === 'cancelled' || paymentStatus === 'refunded' || reservationStatus === 'cancelled') return 'cancelled';
  return 'pending';
}

export async function fetchCanonicalPaymentStatus(orderId: string): Promise<CanonicalPaymentSnapshot> {
  const response = await apiRequest<PaymentStatusResponse>(
    `/payments/midtrans/status/${encodeURIComponent(orderId)}`,
  );

  return {
    order_id: response.data.order_id,
    payment_status: stateFromBackend(response.data.payment.status, response.data.reservation.status),
    reservation_status: response.data.reservation.status,
  };
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

/**
 * Snap callbacks only trigger a backend status refresh. Their payload is intentionally ignored;
 * only the authenticated backend status endpoint can update the UI's canonical payment state.
 */
export async function openSnapCheckout(
  intent: SnapCheckoutIntent,
  onCanonicalStatus: (snapshot: CanonicalPaymentSnapshot) => void,
  onStatusError: (message: string) => void,
): Promise<void> {
  const snap = await loadMidtransSnap();
  let refreshing = false;

  const refreshFromBackend = async (attempts: number) => {
    if (refreshing) return;
    refreshing = true;

    try {
      for (let attempt = 0; attempt < attempts; attempt += 1) {
        const snapshot = await fetchCanonicalPaymentStatus(intent.order_id);
        onCanonicalStatus(snapshot);
        if (snapshot.payment_status !== 'pending') return;
        if (attempt + 1 < attempts) await wait(1500);
      }
    } catch (error) {
      onStatusError(error instanceof Error ? error.message : 'Status pembayaran belum dapat diperiksa.');
    } finally {
      refreshing = false;
    }
  };

  invokeSnapPay(snap, intent.snap_token, {
    onSuccess: () => void refreshFromBackend(6),
    onPending: () => void refreshFromBackend(4),
    onError: () => void refreshFromBackend(4),
    onClose: () => void refreshFromBackend(1),
  });
}
