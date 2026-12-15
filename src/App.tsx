import { useEffect } from 'react'
import CampfireAnimation from './components/CampfireAnimation'
import EducationPage from './components/EducationPage'
import PlaceholderPage from './components/PlaceholderPage'
import WorkPage from './components/WorkPage'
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
  if (page?.slug === 'work') return <WorkPage />
  if (page?.slug === 'education') return <EducationPage />
  if (page) return <PlaceholderPage />

  return <PlaceholderPage />
}

export default App
