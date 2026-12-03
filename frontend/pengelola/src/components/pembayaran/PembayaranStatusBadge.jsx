import Badge from '../ui/Badge'
import { PAYMENT_METHOD } from '../../constants/paymentMethod'
import { PAYMENT_STATUS } from '../../constants/paymentStatus'

export default function PembayaranStatusBadge({ status }) {
  const option = PAYMENT_STATUS[status] ?? PAYMENT_STATUS.pending

  return <Badge className={option.badgeClass}>{option.label}</Badge>
}

export function methodLabel(method) {
  return PAYMENT_METHOD[method]?.label ?? method ?? '-'
}
