import type { NavigationItem } from '../siteNavigation'
import ConstellationNav from './ConstellationNav'
import './PlaceholderPage.css'

function PlaceholderPage({ currentPage }: { currentPage?: NavigationItem['slug'] }) {
  return (
    <main className="placeholder-page">
      <ConstellationNav className="star-nav--compact" currentPage={currentPage} />
      <h1>in progress</h1>
    </main>
  )
}

export default PlaceholderPage
