import { formatVND } from '../api'

interface Props {
  amount: number
  className?: string
}

export default function Money({ amount, className }: Props) {
  return (
    <span className={`mono ${className ?? ''}`}>
      {formatVND(amount)}
    </span>
  )
}
