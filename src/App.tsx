import { useEffect } from 'react'
import CampfireAnimation from './components/CampfireAnimation'
import PlaceholderPage from './components/PlaceholderPage'
import { navigationItems } from './siteNavigation'

function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const page = navigationItems.find((item) => item.path === path)

  useEffect(() => {
    document.title = page
      ? `${page.label} | William Blackmore`
      : 'William Blackmore'
  }, [page])

  if (path === '/') return <CampfireAnimation />
  if (page) return <PlaceholderPage />

  return <PlaceholderPage />
}

export default App
