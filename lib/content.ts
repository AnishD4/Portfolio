/**
 * Everything the site says about Atharv, in one place (from the December 2026 résumé).
 * Sections, JSON-LD and /llms.txt all read from here, so they can't drift apart.
 */

export interface Publication {
  year: string
  venue: string
  title: string
  role: string
  summary: string
  link: { label: string; href: string }
  meta: string[]
}

export const publications: Publication[] = [
  {
    year: '2026',
    venue: 'NSRI Student Research Journal · Vol. 1 · Aug 2026',
    title: 'Ang-1/Tie2 Signaling as a Therapeutic Hypothesis for Hantavirus-Induced Vascular Permeability',
    role: 'Author · National Student Research Institute',
    summary:
      'A review of 2016–2026 literature on endothelial dysfunction, VEGF and glycocalyx degradation in HFRS and HPS, proposing Angiopoietin-1/Tie2 stabilisation as a way to close the vascular leak — with hantavirus-specific animal and clinical studies to test it.',
    link: { label: 'DOI 10.67677/vlv4o75m', href: 'https://doi.org/10.67677/vlv4o75m' },
    meta: ['Biomedicine', 'Virology', 'Review'],
  },
  {
    year: '2026',
    venue: 'VTechWorks, Virginia Tech · July 2026',
    title:
      'Investigation of Production of Agricultural and Forest Biomass as Feedstocks for Bioenergy, Biofuels, and Biobased Products',
    role: 'Lead author · Governor’s School for Agriculture at Virginia Tech',
    summary:
      'Synthesised 23 peer-reviewed and 6 gray-literature sources on biomass feedstocks, then defended the findings as a paper, poster and oral presentation to PhD scientists working in the field.',
    link: { label: 'hdl.handle.net/10919/144108', href: 'https://hdl.handle.net/10919/144108' },
    meta: ['Agriculture', 'Bioenergy', '29 sources'],
  },
]

export interface Role {
  years: string
  role: string
  org: string
  place: string
  points: string[]
}

export const experience: Role[] = [
  {
    years: '2026',
    role: 'AI Summer School — Medical Imaging Informatics',
    org: 'University of Pittsburgh',
    place: 'Pittsburgh, PA',
    points: [
      'Optimised a U-Net segmentation model that outlines cartilage in X-ray images — 94% IoU, competitive with published benchmarks.',
      'Led a 4-person international team through the full model lifecycle, from preprocessing to a final presentation for a panel of researchers.',
      'Worked alongside PhD researchers in deep learning, medical imaging and computational biology.',
    ],
  },
  {
    years: '2026',
    role: 'Governor’s School Scholar — Agriculture',
    org: 'Virginia Tech',
    place: 'Blacksburg, VA',
    points: [
      'Lead author of a published review on biomass feedstocks for bioenergy (VTechWorks).',
      'Presented a research poster, paper and talk at the closing symposium.',
    ],
  },
  {
    years: '2026',
    role: 'Youth Conservation Program',
    org: 'Mobilize Green',
    place: 'Remote · 25 hrs/wk',
    points: [
      'Compared six remediation strategies for the agricultural runoff behind Gulf of Mexico hypoxia; identified constructed wetlands as the most effective for both nitrogen and phosphorus.',
      'Led a team tick-awareness project on species identification, health risks and prevention, and turned it into community safety posters.',
    ],
  },
  {
    years: '2025 — 26',
    role: 'CS Tutor & Curriculum Developer',
    org: 'Code Ninjas',
    place: 'Northern Virginia · 10 hrs/wk',
    points: [
      'Grew a 2-hour cybersecurity module into a 12-hour interactive course — fundamentals, hands-on exercises and threat evaluation.',
      'Tutored 50+ students in debugging, data structures, 2D arrays and JavaScript.',
      'Helped design lessons and technical content for a new artificial-intelligence course.',
    ],
  },
  {
    years: '2025 — 26',
    role: 'Biomedical Researcher',
    org: 'National Student Research Institute',
    place: 'Northern Virginia',
    points: [
      'Authored a published review on hantavirus-induced vascular leakage and the Ang-1/Tie2 pathway.',
      'Proposed hantavirus-specific animal and clinical studies to test the therapeutic hypothesis.',
    ],
  },
]

export interface Project {
  index: string
  title: string
  kind: string
  years: string
  summary: string
  figures: { value: string; label: string }[]
  stack: string[]
}

export const projects: Project[] = [
  {
    index: '01',
    title: 'Inhibitor Screening Network',
    kind: 'Computational biology · Independent research',
    years: '2025 — now',
    summary:
      'A deep-learning model that predicts whether a molecule is likely to block a cancer-related protein — a fast virtual screen that shrinks the experimental search space before anything touches a lab bench.',
    figures: [
      { value: '526K+', label: 'parameters' },
      { value: '95–98%', label: 'test accuracy' },
    ],
    stack: ['Python', 'Deep learning', 'Cheminformatics'],
  },
  {
    index: '02',
    title: 'Cartilage Segmentation',
    kind: 'Medical imaging · University of Pittsburgh',
    years: '2026',
    summary:
      'A tuned U-Net that outlines cartilage in X-ray images, built end to end with an international team — preprocessing, training, evaluation and a final defence to researchers.',
    figures: [
      { value: '94%', label: 'IoU score' },
      { value: '4', label: 'person team' },
    ],
    stack: ['Python', 'U-Net', 'Segmentation'],
  },
  {
    index: '03',
    title: 'Emote Recognition',
    kind: 'Computer vision · Independent',
    years: '2026',
    summary:
      'A facial-recognition system that matches a live face to Clash Royale emotes, using feature extraction and pattern matching — with preprocessing and comparison pipelines tuned for accuracy and runtime.',
    figures: [],
    stack: ['Python', 'OpenCV', 'Feature extraction'],
  },
  {
    index: '04',
    title: 'Academies of Loudoun Hackathon',
    kind: 'Web · Website lead',
    years: '2025 — 26',
    summary:
      'The official site for the hackathon — 23 interactive features and moving parts, built for a global audience with clear layout, simple navigation and reliable performance.',
    figures: [
      { value: '1,200', label: 'users worldwide' },
      { value: '23', label: 'interactive features' },
    ],
    stack: ['React', 'HTML', 'CSS'],
  },
]

/** Smaller builds, listed under the main projects */
export const sketches = [
  { title: 'Minesweeper AI', note: 'Knowledge-based logical inference — never guesses when a safe move exists.' },
  { title: 'Snake RL agent', note: 'Q-learning agent that learns to play from reward alone.' },
  { title: 'A* maze solver', note: 'Heuristic search with a live visualisation of the frontier.' },
  { title: 'This website', note: 'Next.js, React Three Fiber and custom GLSL — plus a hidden CTF.' },
]

export interface Lead {
  title: string
  org: string
  years: string
  figure: { value: string; label: string }
  points: string[]
}

export const leadership: Lead[] = [
  {
    title: 'Club President & Tournament Director',
    org: 'Academies of Loudoun Competitive Programming Club',
    years: 'Sep 2025 — now',
    figure: { value: '170+', label: 'attendees at ACL-IT' },
    points: [
      'Organised the ACL-IT informatics tournament on a $3,900 budget — logistics, judging and technical infrastructure for a day-long contest.',
      'Founded the club and runs weekly training on algorithms, data structures and contest strategy.',
    ],
  },
  {
    title: 'Director of Competition',
    org: 'Lightridge High School CS Honor Society',
    years: 'Sep 2025 — now',
    figure: { value: 'Regional', label: 'programming contests' },
    points: [
      'Plans and runs school-wide and regional programming competitions — rules, scoring and infrastructure.',
      'Works with faculty and student teams to keep events fair, scalable and genuinely hard.',
    ],
  },
  {
    title: 'Founder & Chapter Leader',
    org: 'Hindu Swayamsevak Sangh · Loudoun County',
    years: 'Sep 2024 — now',
    figure: { value: '12 yrs', label: 'of weekly involvement' },
    points: [
      'Founded a county-wide chapter after twelve years as a member; coordinates cross-region events and mentorship.',
    ],
  },
]

export interface Honor {
  rank: string
  title: string
}

export const honors: { group: string; items: Honor[] }[] = [
  {
    group: 'Cybersecurity',
    items: [
      { rank: '1st', title: 'Virginia High School Cyber Cup' },
      { rank: '23rd', title: 'CyberPatriot — national ranking, 3× Platinum' },
      { rank: '67 / 910', title: 'National Cyber Skyline — team' },
      { rank: 'Top 5%', title: 'National Cyber Skyline — individual' },
    ],
  },
  {
    group: 'Hackathons',
    items: [
      { rank: '1st', title: 'Spark Sphere Hackathon' },
      { rank: '1st', title: 'Metal Magic Hackathon' },
      { rank: 'Best UI/UX', title: 'Academies of Loudoun Hackathon' },
    ],
  },
  {
    group: 'STEM',
    items: [
      { rank: '2nd', title: 'GoSTEM Chemistry Competition (TJHSST)' },
      { rank: '2nd', title: 'Purple Comet Math Meet — Virginia, HS division' },
      { rank: '3rd', title: 'Science Olympiad — Dynamic Planet' },
      { rank: '3rd', title: 'Lockheed Martin Code Quest — Advanced' },
      { rank: 'Top 40', title: 'MIT CubeSat course — national' },
    ],
  },
  {
    group: 'Athletics',
    items: [
      { rank: 'Record', title: 'School record — triple jump' },
      { rank: 'Qualifier', title: 'Regionals — indoor & outdoor track' },
      { rank: '4×', title: 'Varsity athlete' },
      { rank: '2nd dan', title: 'Black belt' },
    ],
  },
]

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'Java', 'JavaScript', 'C++', 'SQL', 'MATLAB', 'HTML', 'React'] },
  {
    group: 'Machine learning',
    items: ['Deep learning', 'CNNs & U-Nets', 'Reinforcement learning', 'Computer vision', 'Search & inference', 'Model evaluation'],
  },
  {
    group: 'Security',
    items: ['Linux & Windows hardening', 'Digital forensics', 'Cryptography', 'Reverse engineering', 'Web app security', 'Traffic analysis'],
  },
  {
    group: 'Biology',
    items: ['Cell biology', 'Genetics', 'Microbiology', 'Neuroscience', 'Anatomy & physiology', 'Literature review'],
  },
  {
    group: 'Tools',
    items: ['Git', 'Kali / Ubuntu', 'Wireshark', 'Burp Suite', 'Hashcat', 'Arduino', 'OnShape', 'JetBrains suite'],
  },
]

export const education = {
  school: 'Lightridge High School',
  program: 'Academies of Loudoun — Academy of Engineering & Technology',
  pathway: 'Information Technology pathway',
  gpa: '4.0 / 4.0',
  graduation: 'June 2028',
  coursework: [
    'AP Calculus BC',
    'AP Physics C: Mechanics',
    'AP Computer Science',
    'AP Biology',
    'Research Machine Learning',
    'Robotics',
    'AP Seminar',
    'AP Micro- & Macroeconomics',
  ],
  certifications: ['Python', 'Java', 'JavaScript', 'React', 'SQL', 'R', 'Linux', 'AI Fluency', 'AI Foundations'],
}

/** Rotating hero line — order matches the particle shapes in lib/particleShapes */
export const roles = [
  'Machine-learning developer',
  'Hackathon champion',
  'Competitive programmer',
  'Chess player',
  'Cybersecurity competitor',
  'Biomedical researcher',
  'Triple jumper',
  'Second-degree black belt',
]
