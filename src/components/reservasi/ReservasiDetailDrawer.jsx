import { useEffect } from 'react'
import PaymentStatusBadge, { methodLabel } from '../pembayaran/PembayaranStatusBadge'
import ReservationStatusBadge from './ReservasiStatusBadge'
import {
  getReservationStatusLogs,
  getStatusActions,
} from '../../services/reservasiService'
import { RESERVATION_STATUS } from '../../constants/reservationStatus'
import { formatDateTime, formatRupiah } from '../../utils/format'
import { formatDateNumeric } from '../../utils/formatDate'

const ACTION_TONES = {
  primary: 'bg-brand text-white hover:bg-brand-hover',
  danger: 'bg-danger text-white hover:brightness-95',
}

function InfoRow({ label, children }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-dashboard-line pb-[10px]">
      <dt className="text-[12px] font-semibold leading-[18px] text-dashboard-muted">
        {label}
      </dt>
      <dd className="text-right text-[12px] font-semibold leading-[18px] text-dashboard-ink">
        {children}
      </dd>
    </div>
  )
}

export default function ReservationDetailDrawer({
  open,
  item,
  onClose,
  onAction,
  onRecordCashPayment = () => {},
}) {
  useEffect(() => {
    if (!open) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open || !item) return null

  const actions = getStatusActions(item)
  const isCashPending =
    item.status === 'pending' && item.payment?.method === 'tunai'

  const statusLogs = getReservationStatusLogs(item.id)

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Tutup detail reservasi"
        onClick={onClose}
        className="absolute inset-0 bg-dashboard-ink/40"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="reservasi-detail-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col rounded-l-2xl bg-surface shadow-xl"
      >
        <div className="shrink-0 border-b border-dashboard-line px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase leading-[16.5px] tracking-[1px] text-dashboard-muted">
                Detail Reservasi
              </p>

              <div className="mt-[4px] flex flex-wrap items-center gap-2">
                <h2
                  id="reservasi-detail-title"
                  className="font-display text-[18px] font-bold leading-[27px] text-dashboard-ink"
                >
                  {item.booking_code}
                </h2>

                <ReservationStatusBadge status={item.status} />
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-dashboard-muted transition hover:bg-dashboard-soft hover:text-dashboard-ink focus:outline-none focus:ring-2 focus:ring-brand/40"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <section>
            <h3 className="text-[12px] font-bold uppercase leading-[18px] tracking-[1px] text-dashboard-muted">
              Pelanggan
            </h3>

            <dl className="mt-[10px] grid gap-3">
              <InfoRow label="Nama">{item.user_name}</InfoRow>
              <InfoRow label="Email">{item.user_email}</InfoRow>
              <InfoRow label="Telepon">{item.user_phone}</InfoRow>
            </dl>
          </section>

          <section className="mt-6">
            <h3 className="text-[12px] font-bold uppercase leading-[18px] tracking-[1px] text-dashboard-muted">
              Kamar
            </h3>

            <div className="mt-[10px] overflow-hidden rounded-2xl border border-dashboard-line">
              {item.room_image ? (
                <img
                  src={item.room_image}
                  alt={`Foto kamar ${item.room_number}`}
                  className="h-40 w-full object-cover"
                />
              ) : (
                <div className="grid h-40 w-full place-items-center bg-dashboard-soft text-dashboard-muted">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-10 w-10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="m21 15-5-5L5 21" />
                  </svg>
                </div>
              )}
            </div>

            <dl className="mt-[12px] grid gap-3">
              <InfoRow label="Nomor kamar">{item.room_number}</InfoRow>
              <InfoRow label="Tipe kamar">{item.room_type_name}</InfoRow>
            </dl>
          </section>

          <section className="mt-6">
            <h3 className="text-[12px] font-bold uppercase leading-[18px] tracking-[1px] text-dashboard-muted">
              Menginap
            </h3>

            <dl className="mt-[10px] grid gap-3">
              <InfoRow label="Check-in">
                {formatDateNumeric(item.check_in)}
              </InfoRow>
              <InfoRow label="Check-out">
                {formatDateNumeric(item.check_out)}
              </InfoRow>
              <InfoRow label="Jumlah malam">
                {item.total_nights} malam
              </InfoRow>
              <InfoRow label="Jumlah tamu">
                {item.guest_count} orang
              </InfoRow>
            </dl>
          </section>

          <section className="mt-6">
            <h3 className="text-[12px] font-bold uppercase leading-[18px] tracking-[1px] text-dashboard-muted">
              Rincian Biaya
            </h3>

            <dl className="mt-[10px] grid gap-3">
              <InfoRow label="Harga per malam">
                {formatRupiah(item.price_per_night)}
              </InfoRow>
              <InfoRow label="Jumlah malam">
                {item.total_nights} malam
              </InfoRow>

              <div className="flex items-start justify-between gap-4 pt-[2px]">
                <dt className="text-[12px] font-bold leading-[18px] text-dashboard-ink">
                  Total
                </dt>
                <dd className="text-[14px] font-bold leading-[21px] text-dashboard-deep">
                  {formatRupiah(item.total_price)}
                </dd>
              </div>
            </dl>

            <p className="mt-[6px] text-[11px] leading-[16.5px] text-dashboard-muted">
              {formatRupiah(item.price_per_night)} x {item.total_nights} malam = {formatRupiah(item.total_price)}
            </p>
          </section>

          <section className="mt-6">
            <h3 className="text-[12px] font-bold uppercase leading-[18px] tracking-[1px] text-dashboard-muted">
              Pembayaran
            </h3>

            <dl className="mt-[10px] grid gap-3">
              <InfoRow label="Metode">
                {methodLabel(item.payment?.method) ?? '-'}
              </InfoRow>

              <InfoRow label="Status">
                <PaymentStatusBadge status={item.payment?.status} />
              </InfoRow>

              <InfoRow label="Jumlah tagihan">
                {formatRupiah(item.payment?.amount ?? item.total_price)}
              </InfoRow>

              {item.payment_deadline ? (
                <InfoRow label="Batas bayar">
                  {formatDateTime(item.payment_deadline)}
                </InfoRow>
              ) : null}

              <InfoRow label="Waktu bayar">
                {formatDateTime(item.payment?.paid_at)}
              </InfoRow>
            </dl>

            {isCashPending && (
              <p className="mt-3 text-xs text-dashboard-muted">
                Pelanggan memilih bayar di resepsionis. Catat pembayaran setelah uang diterima.
              </p>
            )}
          </section>

          <section className="mt-6">
            <h3 className="text-[12px] font-bold uppercase leading-[18px] tracking-[1px] text-dashboard-muted">
              Riwayat Status
            </h3>

            {statusLogs.length > 0 ? (
              <ol className="mt-[10px] space-y-3">
                {[...statusLogs].reverse().map((log, index) => {
                  const from = log.old_status
                    ? RESERVATION_STATUS[log.old_status]?.label ?? log.old_status
                    : null

                  const to =
                    RESERVATION_STATUS[log.new_status]?.label ??
                    log.new_status ??
                    '-'

                  return (
                    <li
                      key={`${log.changed_at}-${log.new_status}-${index}`}
                      className="border-b border-dashboard-line pb-3 last:border-b-0 last:pb-0"
                    >
                      <p className="text-[12px] font-semibold leading-[18px] text-dashboard-ink">
                        {from ? `${from} → ${to}` : to}
                      </p>

                      <p className="mt-1 text-[11px] leading-[16.5px] text-dashboard-muted">
                        {formatDateTime(log.changed_at)} · {log.changed_by || 'Sistem'}
                        {log.note ? ` · ${log.note}` : ''}
                      </p>
                    </li>
                  )
                })}
              </ol>
            ) : (
              <p className="mt-[10px] text-[12px] leading-[18px] text-dashboard-muted">
                Belum ada riwayat status.
              </p>
            )}
          </section>
        </div>

        {(actions.length > 0 || isCashPending) && (
          <div className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-line px-6 py-4">
            {isCashPending && (
              <button
                type="button"
                onClick={() => onRecordCashPayment(item)}
                className={`h-10 rounded-md px-[18px] text-[12px] font-bold leading-[18px] transition focus:outline-none focus:ring-2 focus:ring-brand/40 ${ACTION_TONES.primary}`}
              >
                Catat Pembayaran
              </button>
            )}

            {actions.map((action) => (
              <button
                key={action.next}
                type="button"
                disabled={action.disabled}
                aria-disabled={action.disabled || undefined}
                title={action.disabled ? action.disabledReason : action.label}
                onClick={() => onAction(item, action.next)}
                className={`h-10 rounded-md px-[18px] text-[12px] font-bold leading-[18px] transition focus:outline-none focus:ring-2 focus:ring-brand/40 ${
                  action.disabled
                    ? 'cursor-not-allowed bg-dashboard-soft text-dashboard-muted'
                    : ACTION_TONES[action.tone]
                }`}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </aside>
    </div>
  )
}