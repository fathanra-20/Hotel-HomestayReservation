import assert from 'node:assert/strict';
import test from 'node:test';
import { invokeSnapPay, normalizeSnapCheckoutIntent } from '../src/services/snapClient.ts';
import { paymentMethodLabel, paymentMethodToCode } from '../src/services/paymentMethods.ts';

test('passes the backend-issued Snap token to Snap and wires all callbacks', () => {
  const received = [];
  const snap = {
    pay(token, callbacks) {
      received.push(token);
      callbacks.onSuccess();
      callbacks.onPending();
      callbacks.onError();
      callbacks.onClose();
    },
  };
  const callbacks = { onSuccess: 0, onPending: 0, onError: 0, onClose: 0 };

  invokeSnapPay(snap, 'sandbox-token-from-backend', {
    onSuccess: () => { callbacks.onSuccess += 1; },
    onPending: () => { callbacks.onPending += 1; },
    onError: () => { callbacks.onError += 1; },
    onClose: () => { callbacks.onClose += 1; },
  });

  assert.deepEqual(received, ['sandbox-token-from-backend']);
  assert.deepEqual(callbacks, { onSuccess: 1, onPending: 1, onError: 1, onClose: 1 });
});

test('maps selected payment methods to Midtrans method codes', () => {
  assert.equal(paymentMethodToCode('Kartu Kredit / Debit'), 'card');
  assert.equal(paymentMethodToCode('Virtual Account BCA'), 'bca_va');
  assert.equal(paymentMethodToCode('Virtual Account Mandiri'), 'mandiri_bill');
  assert.equal(paymentMethodToCode('QRIS & Dompet Digital'), 'qris');
  assert.equal(paymentMethodLabel('card'), 'Kartu Kredit / Debit');
});

test('does not open Snap when the token is empty', () => {
  let called = false;

  assert.throws(
    () => invokeSnapPay({ pay: () => { called = true; } }, '  ', {
      onSuccess() {},
      onPending() {},
      onError() {},
      onClose() {},
    }),
    /token kosong/i,
  );
  assert.equal(called, false);
});

test('accepts a valid Midtrans checkout intent with non-empty snap_token', () => {
  const intent = normalizeSnapCheckoutIntent({
    gateway: 'midtrans',
    order_id: 'PAY-20261218-JRC14A',
    snap_token: 'snap-token-valid',
    redirect_url: 'https://app.sandbox.midtrans.com/snap/v2/vtweb/test',
  });

  assert.deepEqual(intent, {
    gateway: 'midtrans',
    order_id: 'PAY-20261218-JRC14A',
    snap_token: 'snap-token-valid',
    redirect_url: 'https://app.sandbox.midtrans.com/snap/v2/vtweb/test',
  });
});

test('rejects checkout intents missing snap_token, order_id, or non-midtrans gateway (HTTP 202 / malformed)', () => {
  assert.equal(normalizeSnapCheckoutIntent(null), null);
  assert.equal(normalizeSnapCheckoutIntent(undefined), null);
  assert.equal(
    normalizeSnapCheckoutIntent({ gateway: 'midtrans', order_id: 'PAY-1', snap_token: '' }),
    null,
  );
  assert.equal(
    normalizeSnapCheckoutIntent({ gateway: 'midtrans', order_id: 'PAY-1', snap_token: '   ' }),
    null,
  );
  assert.equal(
    normalizeSnapCheckoutIntent({ gateway: 'midtrans', order_id: '', snap_token: 'tok-1' }),
    null,
  );
  assert.equal(
    normalizeSnapCheckoutIntent({ gateway: 'simulated', order_id: 'PAY-1', snap_token: 'tok-1' }),
    null,
  );
});

test('invokes onClose callback when user closes Snap popup without marking paid', () => {
  let closed = 0;
  let succeeded = 0;
  const snap = {
    pay(_token, callbacks) {
      callbacks.onClose();
    },
  };

  invokeSnapPay(snap, 'valid-token', {
    onSuccess: () => { succeeded += 1; },
    onPending: () => {},
    onError: () => {},
    onClose: () => { closed += 1; },
  });

  assert.equal(closed, 1);
  assert.equal(succeeded, 0);
});
