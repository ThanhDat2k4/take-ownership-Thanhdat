interface Props {
  grade: string
}

const GRADE_LABEL: Record<string, string> = {
  A: 'Like new',
  B: 'Light wear',
  C: 'Visible wear',
  Parts: 'For parts',
}

const GRADE_STYLE: Record<string, React.CSSProperties> = {
  A: { background: '#06D6A0', color: '#073B4C' },
  B: { background: '#FFC145', color: '#073B4C' },
  C: { background: '#F78C6B', color: '#073B4C' },
  Parts: { background: '#EF476F', color: '#fff' },
}

export default function GradeBadge({ grade }: Props) {
  const style = GRADE_STYLE[grade] ?? { background: '#CDD8DB', color: '#073B4C' }
  return (
    <span
      style={{
        ...style,
        padding: '2px 8px',
        borderRadius: '999px',
        fontSize: '0.75rem',
        fontWeight: 700,
        letterSpacing: '0.03em',
        whiteSpace: 'nowrap',
      }}
    >
      {grade} · {GRADE_LABEL[grade] ?? grade}
    </span>
  )
}
