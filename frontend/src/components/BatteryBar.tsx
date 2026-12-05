interface Props {
  value: number | null
}

export default function BatteryBar({ value }: Props) {
  if (value === null) return null

  const color =
    value >= 80 ? '#06D6A0' : value >= 50 ? '#FFC145' : '#EF476F'

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div
        style={{
          flex: 1,
          height: '6px',
          background: '#CDD8DB',
          borderRadius: '3px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${value}%`,
            height: '100%',
            background: color,
            borderRadius: '3px',
            transition: 'width 0.3s ease',
          }}
        />
      </div>
      <span className="mono" style={{ fontSize: '0.8rem', color: '#073B4C', minWidth: '36px' }}>
        {value}%
      </span>
    </div>
  )
}
