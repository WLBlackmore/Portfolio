import { navigationItems } from '../siteNavigation'
import './ConstellationNav.css'

const constellationItems = [
  ...navigationItems,
  { label: 'Campsite', path: '/', slug: 'campsite' },
] as const

type ConstellationNavProps = {
  className?: string
  currentPage?: (typeof constellationItems)[number]['slug']
}

function ConstellationNav({ className, currentPage }: ConstellationNavProps) {
  return (
    <nav className={className ? `star-nav ${className}` : 'star-nav'} aria-label="Explore the portfolio">
      <svg
        className="star-nav__lines"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <line x1="12" y1="24" x2="36" y2="55" />
        <line x1="12" y1="80" x2="36" y2="55" />
        <line x1="36" y1="55" x2="65" y2="18" />
        <line x1="36" y1="55" x2="66" y2="80" />
        <line x1="65" y1="18" x2="90" y2="50" />
        <line x1="66" y1="80" x2="90" y2="50" />
      </svg>

      {constellationItems.map((item) => (
        <a
          className={`star-nav__item star-nav__item--${item.slug}`}
          href={item.path}
          key={item.path}
          aria-current={item.slug === currentPage ? 'page' : undefined}
        >
          <span className="star-nav__star" aria-hidden="true">✦</span>
          <span className="star-nav__label">{item.label}</span>
        </a>
      ))}
    </nav>
  )
}

export default ConstellationNav
