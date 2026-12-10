export const navigationItems = [
  { label: 'Work', path: '/work', slug: 'work' },
  { label: 'Education', path: '/education', slug: 'education' },
  { label: 'Projects', path: '/projects', slug: 'projects' },
  { label: 'Places', path: '/places', slug: 'places' },
  { label: 'About', path: '/about', slug: 'about' },
] as const

export type NavigationItem = (typeof navigationItems)[number]
