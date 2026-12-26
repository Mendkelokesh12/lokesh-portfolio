export default function TechStackBadges({
  stack,
  compact = false,
  ariaLabel = 'Technology stack',
}: {
  stack: string[]
  compact?: boolean
  ariaLabel?: string
}) {
  return (
    <ul
      className={`m-0 p-0 list-none flex flex-wrap ${compact ? 'is-compact gap-[5px]' : 'gap-[6px]'}`}
      aria-label={ariaLabel}
    >
      {stack.map((tech) => (
        <li
          key={tech}
          className={`inline-flex items-center rounded-[6px] border border-solid border-border-glass bg-surface-card text-text-soft font-medium leading-[1.4] tracking-[0] whitespace-nowrap ${
            compact ? 'py-[3px] px-2 text-[11.5px] gap-[5px]' : 'py-1 px-[10px] text-[12.5px] gap-[6px]'
          }`}
        >
          <span>{tech}</span>
        </li>
      ))}
    </ul>
  )
}
