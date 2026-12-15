export const hotelMapIntro = {
  company: 'HotelMap',
  companyUrl: 'https://www.hotelmap.com/',
  role: 'AI & Automation Engineer Intern',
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
      'Led development of a service that lets AI agents compose and send email across multiple services, using Kafka for asynchronous processing, Amazon SES for delivery, and S3 for archival.',
      'Developed a LangGraph copilot that uses a hybrid intent classifier to route requests to specialized agents with task-specific tools.',
      'Designed and deployed an AI translation pipeline that processes content in batches to reduce costs and save dozens of hours of manual work.',
      'Built an OAuth 2.0 and OpenID Connect authentication system from scratch, connecting a custom identity provider to a backend for frontend. Implemented the authorization code flow with PKCE, token lifecycle management, secure sessions, and API authorization.',
      'Automated Kubernetes deployments on AWS with a CI/CD pipeline using Docker, GitHub Actions, ECR, EKS, IAM, and Argo CD.',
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
      'Integrated and benchmarked frontier and open-source vision models to improve how accurately and reliably we could extract data from complex PDF floorplans.',
      'Matched room geometry from floorplans with room details from tables to build 3D hotel models and interactive floorplans in Mapbox.',
      'Built FastAPI services that let other applications query a geospatial database for floorplan geometry, room metadata, and related spatial data.',
      'Integrated an interactive voice agent using WebSockets so users could navigate the application with spoken commands.',
      'Used optimization algorithms, including simulated annealing, to find more efficient schedules while accounting for room capacities and logistical constraints.',
    ],
    technologies: ['FastAPI', 'React', 'PostgreSQL', 'Mapbox', 'Vision Language Models'],
  },
  {
    label: 'Contract work',
    role: 'Special Projects Developer',
    dates: 'Feb. 2025 – Present',
    arrangement: 'Part-time contract',
    overview: 'I joined HotelMap on contract as a Special Projects Developer. During my academic terms, I’ve continued working part-time with the team on a range of automation projects while pursuing my software engineering degree full-time at McGill.',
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
