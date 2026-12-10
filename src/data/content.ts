/* ============================================================================
 *  ALL SITE CONTENT LIVES HERE.
 *  Edit text in this file and the whole site updates. No other file needs to
 *  change for copy edits. Anything marked TODO is a placeholder to confirm.
 * ========================================================================== */

const base = import.meta.env.BASE_URL

/** Resolve a file inside /public so it works on any host (incl. GitHub Pages). */
export const asset = (path: string) => `${base}${path.replace(/^\//, '')}`

export const person = {
  firstName: 'Astha',
  lastName: 'Bisht',
  fullName: 'Astha Bisht',
  initials: 'AB',
  title: 'LinkedIn Optimisation Expert | Personal Branding Specialist',
  location: 'India',
  locationNote: 'Works remotely with global clients (USA, UAE)',
  email: 'asthabisht07@gmail.com',
  linkedin: 'https://www.linkedin.com/in/astha-bisht-54084a28a/',
  linkedinHandle: 'in/astha-bisht-54084a28a',
  languages: ['English', 'Hindi'],
  resume: asset('Astha_Bisht_Resume.pdf'),
  photo: {
    hero: asset('astha.webp'),
    heroSmall: asset('astha-480.webp'),
    heroFallback: asset('astha.jpg'),
    heroAlt: 'Portrait of Astha Bisht smiling in a garden, wearing a black jacket',
    candid: asset('astha-trophy.webp'),
    candidAlt: 'Astha Bisht smiling on campus at night, holding up her trophy',
  },
}

/* ---------------------------------------------------------------------------
 * The roles she is looking for, taken from her résumé headline and current job.
 * Recruiters see this first, so keep it accurate.
 * ------------------------------------------------------------------------- */
export const openTo = {
  headline: 'Open to full-time roles',
  roles: ['Personal Branding Specialist', 'LinkedIn Optimisation Specialist', 'Resume Writer / Career Coach'],
  // TODO: confirm work preference (remote / hybrid / on-site, cities) and notice period.
  workMode: 'Remote-ready · based in India',
}

export const hero = {
  eyebrow: 'Psychology major · Personal brand builder',
  // The word wrapped in *asterisks* gets the hand-drawn circle.
  headline: 'I help people be *seen* for who they really are.',
  rotatingRoles: [
    'LinkedIn Optimisation Expert',
    'Personal Branding Specialist',
    'Resume Coach',
    'Psychology Student',
  ],
  intro:
    'Psychology student by degree, personal-branding specialist by trade. I turn ordinary LinkedIn profiles and résumés into stories recruiters actually stop scrolling for.',
  ctaPrimary: "Let's work together",
  ctaSecondary: 'Download Résumé',
  margins: {
    note: "hi, I'm Astha!",
    badge: 'PSYCH MAJOR • BRAND BUILDER • RESUME COACH • ',
  },
}

/* ---------------------------------------------------------------------------
 * "Recruiter TL;DR": the 30-second summary card.
 * ------------------------------------------------------------------------- */
export const tldr = {
  kicker: 'For busy recruiters',
  title: 'The 30-second version',
  rows: [
    { label: 'Looking for', value: 'Personal Branding, LinkedIn Optimisation or Résumé Writing / Career Coaching roles' },
    { label: 'Experience', value: '1.5+ years of paid, remote client work (UAE, USA, India), alongside college' },
    { label: 'Right now', value: 'Resume Coach at Hidani Tech (USA) · 4th-year Psychology student at BML Munjal University' },
    { label: 'Proof', value: 'Rewrote 200+ LinkedIn profiles a month · clients were shortlisted for interviews 60%+ more often' },
    { label: 'Also', value: 'National-level table tennis player · 2× university gold medallist' },
    { label: 'Languages', value: 'English, Hindi' },
  ],
}

/* ---------------------------------------------------------------------------
 * About: one short paragraph that lights up as you read it.
 * Words wrapped in *asterisks* are highlighted.
 * ------------------------------------------------------------------------- */
export const about = {
  kicker: 'About me',
  paragraph:
    'I’m a 4th-year Liberal Arts student at BML Munjal University, majoring in Psychology. Since my second year I’ve also been doing the real thing: rewriting LinkedIn profiles and résumés for clients in Dubai, the US and India, remotely, between classes. What I’ve learnt is simple. Most people don’t lack *talent.* They lack the *words* for it.',
  tracks: [
    {
      label: 'In class',
      title: 'Psychology major',
      place: 'BML Munjal University · Year 4',
      points: ['B.A. (Liberal Arts), currently in semester 7', 'Clinical psychology, research methods and a dissertation underway', 'Field immersion in Suriyagaon, Uttarakhand'],
    },
    {
      label: 'At work',
      title: 'Personal branding, for real clients',
      place: 'Remote · since Aug 2024',
      points: ['Now: Resume Coach at Hidani Tech (USA)', 'Before: LinkedIn & cover-letter specialist at LearnWithFaiz (Dubai)', 'Plus six months in sales at Madpackers'],
    },
  ],
  bridge: 'Where the two meet: I listen like a psychologist and write like a marketer.',
}

/* ---------------------------------------------------------------------------
 * Experience, decoded: the three jobs in plain English.
 * Every number comes straight from her résumé.
 * `start`/`end` are [year, month]; end: null = present.
 * ------------------------------------------------------------------------- */
export type Job = {
  id: string
  company: string
  role: string
  place: string
  period: string
  start: [number, number]
  end: [number, number] | null
  lane: 0 | 1
  oneLiner: string
  stats: { n: string; what: string }[]
  did: string[]
  also: string
}
export const work = {
  kicker: 'Experience, decoded',
  title: 'Three jobs, in *plain* English.',
  intro: 'No résumé-speak. Just what I did, who it was for, and what changed.',
  timelineNote: 'all remote · all alongside college',
  source: 'Every number here is from my résumé.',
  // the order the roles play in, current first
  playOrder: ['hidani', 'lwf', 'madpackers'],
  jobs: [
    {
      id: 'lwf',
      company: 'LearnWithFaiz',
      role: 'LinkedIn Optimisation Expert & Cover Letter Specialist',
      place: 'Dubai, UAE · Remote',
      period: 'Aug 2024 – Mar 2026',
      start: [2024, 8],
      end: [2026, 3],
      lane: 0,
      oneLiner: 'I rewrote LinkedIn profiles, résumés and cover letters for clients across industries, so recruiters could find them, and want to call them.',
      stats: [
        { n: '200+', what: 'LinkedIn profiles rewritten, every month' },
        { n: '60–80%', what: 'more appearances in recruiter searches' },
        { n: '60%+', what: 'more interview shortlists from my résumés' },
      ],
      did: ['LinkedIn SEO', 'Personal branding', 'ATS résumés', 'Cover letters', 'Client success'],
      also: 'Cover letters that got 65%+ more replies · 9 in 10 clients happy, and many came back.',
    },
    {
      id: 'madpackers',
      company: 'Madpackers Hostel',
      role: 'Salesperson',
      place: 'India · Remote',
      period: 'Feb 2025 – Aug 2025',
      start: [2025, 2],
      end: [2025, 8],
      lane: 1,
      oneLiner: 'I talked to guests, figured out what they were looking for, and turned those conversations into bookings.',
      stats: [
        { n: '+50%', what: 'more bookings from my conversations' },
        { n: '80%+', what: 'more guests coming back to stay again' },
        { n: '+75%', what: 'more revenue from upgrades and add-ons' },
      ],
      did: ['Sales conversion', 'Upselling', 'Guest relationships', 'Brand voice'],
      also: 'Better reviews and happier guests for the brand.',
    },
    {
      id: 'hidani',
      company: 'Hidani Tech',
      role: 'Resume Coach',
      place: 'USA · Remote',
      period: 'Aug 2026 – Present',
      start: [2026, 8],
      end: null,
      lane: 0,
      oneLiner: 'I sit down with job seekers one-on-one, work out the job they actually want, and rebuild their résumé around it.',
      stats: [
        { n: '20+', what: 'one-on-one calls to learn what each client wants' },
        { n: '25+', what: 'résumés rebuilt so screening software picks them up' },
        { n: '+20%', what: 'client satisfaction after coaching' },
      ],
      did: ['Client discovery', 'Résumé strategy', 'ATS keywords', 'Editing', 'Career coaching'],
      also: 'Tailored résumé strategies for 15+ clients · 30+ drafts reviewed line by line.',
    },
  ] as Job[],
}

/* ---------------------------------------------------------------------------
 * Services
 * ------------------------------------------------------------------------- */
export type Service = { id: 'linkedin' | 'brand' | 'ats' | 'letter' | 'coach'; name: string; text: string; tags: string[]; proof: string }
export const services = {
  kicker: 'What I do',
  title: 'Five ways I help people get *noticed.*',
  bookTitle: 'Five ways I help people get noticed.',
  bookSub: 'A short book of services',
  end: { title: 'That’s the book.', text: 'Want your chapter written next? I’d love to hear about the role you’re hiring for, or the profile you want fixed.' },
  items: [
    { id: 'linkedin', name: 'LinkedIn Profile Optimisation', text: 'Keyword-led headlines, About sections and experience entries that show up in recruiter searches.', tags: ['SEO', 'Keywords', 'Visibility'], proof: 'Profiles I optimised showed up in 60–80% more recruiter searches.' },
    { id: 'brand', name: 'Personal Branding', text: 'A clear, consistent story of who you are and what you’re great at, across every profile.', tags: ['Positioning', 'Storytelling'], proof: 'Clients saw 80%+ more profile views and connection requests.' },
    { id: 'ats', name: 'ATS Resume Writing', text: 'Achievement-focused résumés with role-specific keywords and formatting that gets past the bots.', tags: ['ATS', 'Formatting'], proof: 'My clients were shortlisted for interviews 60–65% more often.' },
    { id: 'letter', name: 'Cover Letters', text: 'Tailored letters written for the role, the company and the person reading them.', tags: ['Tailored', 'Persuasive'], proof: 'Applications with my letters got 65%+ more replies.' },
    { id: 'coach', name: 'Career Coaching', text: 'Finding your transferable skills and the narrative that ties your career together.', tags: ['Narrative', 'Clarity'], proof: '20+ clients coached on their story; satisfaction up 20%.' },
  ] as Service[],
  demo: {
    kicker: 'Before → After',
    title: 'Watch a profile come to life.',
    disclaimer: 'Illustrative example built for this site, not a real client profile.',
    before: {
      headline: 'Student | Hardworking | Looking for opportunities',
      about: 'I am a hardworking and dedicated person looking for a good opportunity to grow.',
      skills: ['MS Office', 'Teamwork', 'Hardworking'],
    },
    after: {
      headline: 'Marketing Analyst · Turning customer data into growth stories · SQL · GA4 · Storytelling',
      about: 'I help brands understand their customers. In my last role, I turned survey data into a campaign story the whole team rallied behind…',
      skills: ['Marketing Analytics', 'SQL', 'Google Analytics 4', 'Consumer Insight'],
      notes: ['keyword-rich headline', 'a story, not a list', 'skills match the target role'],
    },
  },
}

/* ---------------------------------------------------------------------------
 * Education: not a list of courses, but what four years at BML taught her.
 * `from` = the courses / projects behind each lesson.
 * TODO: add her capstone + dissertation topics and a line on what she did in
 * Suriyagaon, if she'd like them shown.
 * ------------------------------------------------------------------------- */
export type Lesson = { n: string; title: string; learned: string; atWork: string; from: string[]; feature?: boolean }
export const education = {
  kicker: 'Education',
  title: 'What BML taught me.',
  school: 'BML Munjal University',
  degree: 'B.A. (Liberal Arts) · Psychology major',
  status: 'Year 4 · semester 7 of 8',
  semester: 7,
  totalSemesters: 8,
  intro: 'Four years of liberal arts, boiled down to six things I can actually do.',
  lessons: [
    {
      n: '01',
      title: 'Read people properly',
      learned: 'How to understand someone with structure, not assumptions: what they say, what they leave out, and why.',
      atWork: 'Every client call I take starts like an intake, not a form.',
      from: ['Psychological Testing', 'Clinical Diagnosis & Case Formulation', 'Working with Psychological Distress', 'Understanding Abnormality'],
    },
    {
      n: '02',
      title: 'Research that holds up',
      learned: 'Designing a study, collecting real data (numbers and interviews) and telling signal from noise.',
      atWork: 'I check what’s working on a profile instead of guessing.',
      from: ['Empirical Research Methods', 'Doing Psychological Research I & II', 'Capstone I & II', 'Dissertation (in progress)'],
    },
    {
      n: '03',
      title: 'Learn from the field',
      learned: 'An immersive study of childhood, youth and community life in Suriyagaon, Uttarakhand, plus a community engagement project and an internship.',
      atWork: 'Psychology stopped being theory. People became the point.',
      from: ['Suriyagaon immersion · CYS minor', 'Community Engagement Project', 'Internship'],
      feature: true,
    },
    {
      n: '04',
      title: 'Words that land',
      learned: 'Two writing seminars and two semesters on listening, receiving and communicating.',
      atWork: 'Headlines, About sections and cover letters people actually finish reading.',
      from: ['Writing Seminar I & II', 'Listening, Receiving & Communicating I & II'],
    },
    {
      n: '05',
      title: 'Why work matters to people',
      learned: 'How identity, self-image and work are tangled up together.',
      atWork: 'A career story is an identity story, so I write it like one.',
      from: ['Psychology of Work', 'Self & Identity', 'Cultures of the Psyche'],
    },
    {
      n: '06',
      title: 'Look at it from every side',
      learned: 'Philosophy, sociology, economics, history and computing: the liberal-arts habit of seeing a problem from many angles.',
      atWork: 'I’ve written for clients across very different industries.',
      from: ['Reason & Logic', 'Thinking like a Sociologist', 'Intro to Economics', 'Reading Delhi', 'Thinking with Computers'],
    },
  ] as Lesson[],
}

/* ---------------------------------------------------------------------------
 * Skills
 * ------------------------------------------------------------------------- */
export const skills = {
  kicker: 'Skills',
  title: 'What’s on my board.',
  hint: 'go on, rearrange them',
  core: [
    'LinkedIn Profile Optimisation',
    'Personal Branding',
    'ATS Resume Writing',
    'Keyword Strategy',
    'Career Branding',
    'Positioning Strategy',
    'Content Writing',
    'Conversion Copywriting',
    'Recruiter Engagement',
    'Profile Visibility Enhancement',
    'SEO-Driven LinkedIn Optimisation',
    'Resume Optimisation',
    'Cover Letter Strategy & Customisation',
    'Client Consultation',
    'Client Needs Analysis',
    'Sales Conversion',
    'Customer Engagement',
    'Social Media Profile Enhancement',
    'Personal Brand Storytelling',
    'Attention to Detail',
    'Effective Communication',
  ],
  tools: [
    'LinkedIn Analytics & Optimisation Techniques',
    'Microsoft Office Suite (Word, Excel, PowerPoint)',
    'Content Writing & Editing Tools',
    'Basic SEO & Keyword Research',
  ],
}

/* ---------------------------------------------------------------------------
 * Beyond work: table tennis
 * ------------------------------------------------------------------------- */
export const sport = {
  kicker: 'Off the clock',
  title: 'I also play to win.',
  intro:
    'Away from résumés, I’m a competitive table tennis player. I’ve played at the national level and won two gold medals in university sport.',
  // TODO: add tournament names / years if you'd like them shown (e.g. "Nationals, 20XX").
  achievements: [
    { big: 'Nationals', small: 'Played table tennis at the national level' },
    { big: '2× Gold', small: 'University-level table tennis' },
  ],
  lessons: [
    { title: 'Read the person across the table', text: 'Spin, stance, a split-second hesitation. Table tennis is applied psychology at 100 km/h.' },
    { title: 'Stay calm at 10–10', text: 'Composure under pressure, on deadlines and in client calls alike.' },
    { title: 'Train the basics daily', text: 'Small, repeated improvements win matches, and they build careers too.' },
  ],
  photoCaption: 'off the clock :)',
}

/* ---------------------------------------------------------------------------
 * Contact
 * ------------------------------------------------------------------------- */
export const contact = {
  kicker: 'Contact',
  title: 'Got a role in mind? Let’s talk.',
  text: 'I’m looking for roles in personal branding, LinkedIn optimisation and résumé or career coaching. If you’re hiring, or just want a sharper profile, my inbox is open.',
  // Optional: paste a Formspree endpoint (https://formspree.io/f/xxxx) to send
  // the form without opening an email app. Leave empty to use mailto.
  formspreeEndpoint: '', // TODO (optional)
}

export const nav = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'services', label: 'Services' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]

export const marquee = ['LinkedIn Optimisation', 'Personal Branding', 'ATS Résumés', 'Cover Letters', 'Career Coaching', 'Psychology']

/* ---------------------------------------------------------------------------
 * The hand-over between the two halves of the page.
 * ------------------------------------------------------------------------- */
export const interlude = {
  label: 'Part two',
  lines: ['Off the résumé:', 'the student,', 'the athlete,', 'the *person.*'],
}

/** Orchid artwork (rendered by `npm run render-orchids`). */
export const orchids = {
  bloom: asset('orchid-bloom.webp'),
  bloomBlur: asset('orchid-bloom-blur.webp'),
  bloomDeep: asset('orchid-bloom-deep.webp'),
  spray: asset('orchid-spray.webp'),
  sprayBlur: asset('orchid-spray-blur.webp'),
}
