export const hotelMapIntro = {
  company: 'HotelMap',
  companyUrl: 'https://www.hotelmap.com/',
  role: 'AI & Automation Engineer',
  dates: 'Feb. 2025 – Present',
  location: 'London, UK',
  summary: 'Built AI-driven systems for large-scale logistics and intelligent automation.',
  engagements: 'Two full-time internships (4 and 8 months) and part-time contract work alongside my studies.',
}

export const hotelMapTimeline = [
  {
    label: '2026 internship',
    role: 'AI & Automation Engineer Intern',
    dates: 'Jan. – Aug. 2026',
    arrangement: 'Full-time · 8 months',
    overview: 'I built services that let AI agents handle email, route requests to specialized tools, and translate content across HotelMap applications.',
    contributions: [
      'Led development of an email service for AI agents, using Kafka for asynchronous processing, Amazon SES for delivery, and S3 for message archival.',
      'Built a LangGraph copilot that classifies incoming requests and routes them to specialized agents with their own tools.',
      'Automated translation with batch processing, saving dozens of hours of manual work.',
      'Built an OAuth 2.0 and OpenID Connect authentication system and automated Kubernetes deployments on AWS.',
    ],
    technologies: ['React', 'FastAPI', 'TypeScript', 'LangGraph', 'Kafka', 'MongoDB', 'MySQL', 'OAuth 2.0', 'AWS', 'Amazon SES', 'S3', 'Docker', 'Kubernetes', 'Argo CD'],
  },
  {
    label: '2025 internship',
    role: 'AI Integration Engineer Intern',
    dates: 'May – Aug. 2025',
    arrangement: 'Full-time · 4 months',
    overview: 'I worked on a spatial intelligence project that used vision-language models to combine floorplans with tabular data to derive logistical insights.',
    contributions: [
      'Benchmarked vision models on complex PDF floorplans to improve data extraction.',
      'Combined floorplan geometry with room metadata to build interactive 3D hotel maps in Mapbox.',
      'Built FastAPI services backed by a geospatial database to serve room and floorplan data.',
      'Applied simulated annealing to scheduling problems with room capacities and logistical constraints.',
    ],
    technologies: ['FastAPI', 'React', 'PostgreSQL', 'Mapbox', 'Vision Language Models'],
  },
  {
    label: 'Contract work',
    role: 'Special Projects Developer',
    dates: 'Feb. 2025 – Present',
    arrangement: 'Part-time contract',
    overview: 'I joined the Special Projects team part-time alongside my studies. I returned to contract work between my full-time internships and resumed it after my second term.',
    contributions: ['Developed experimental data visualizations with React and D3.js.'],
    technologies: ['FastAPI', 'React', 'D3.js'],
  },
]

export const workContent = {
  company: 'Versaterm',
  companyUrl: 'https://www.versaterm.com/',
  role: 'Full-stack Developer Intern',
  dates: 'May 2024 – Aug. 2024',
  location: 'Ottawa, Canada',
  summary: 'Developed mission-critical software for fire, EMS, and police services across North America.',
  overview: 'Implemented full-stack features in vCAD, a mission-critical computer-aided dispatch platform that 911 dispatchers use to coordinate emergency response.',
  contributions: [
    'Improved the reliability of fire truck dispatch recommendations for departments across North America by refining how vCAD cached data in Redis.',
    'Automated data archival with scheduled SQL scripts and Redlock, archiving more than 1 million records across multiple clients.',
    'Spoke directly with clients throughout development to understand their workflows, clarify requirements, and translate feedback into product improvements.',
    'Localized more than 500 forms and wrote Bash scripts to automate repetitive steps in the localization process.',
    'Resolved race conditions and other complex bugs to improve the reliability of emergency radio communications.',
  ],
  technologies: ['C#', 'SQL', 'Redis', 'Bash', 'Linux', 'Jira'],
}
