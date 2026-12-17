/** Business approach — DRAFT content for client review. */

export const PRINCIPLES = [
  {
    title: 'Vision first',
    text: 'We begin with where you intend to go. Every recommendation is measured against that direction.',
  },
  {
    title: 'Value, made visible',
    text: 'We agree what success looks like at the start, and report against it honestly.',
  },
  {
    title: 'Precision in delivery',
    text: 'Clear scopes, documented decisions and disciplined follow-through, every time.',
  },
  {
    title: 'Partnership with discretion',
    text: 'We work as an extension of your team and treat your information with care.',
  },
  {
    title: 'Continuous refinement',
    text: 'We review, learn and improve — during an engagement and long after it.',
  },
] as const;

export const METHOD = [
  {
    key: 'listen',
    title: 'Listen',
    caption: 'Understand the ambition',
    text: 'Structured conversations with leadership and teams to understand objectives, constraints and context.',
  },
  {
    key: 'study',
    title: 'Study',
    caption: 'Establish the facts',
    text: 'Research, data review and on-the-ground observation build an accurate picture before anything is recommended.',
  },
  {
    key: 'design',
    title: 'Design',
    caption: 'Shape the solution',
    text: 'Options are developed, tested against your objectives and refined into a clear, costed plan.',
  },
  {
    key: 'deliver',
    title: 'Deliver',
    caption: 'Execute with discipline',
    text: 'Implementation is governed with clear milestones, named owners and quality checks at every stage.',
  },
  {
    key: 'sustain',
    title: 'Sustain',
    caption: 'Measure and improve',
    text: 'Results are tracked against agreed measures, and the approach is refined as your organisation evolves.',
  },
] as const;

export const ENGAGEMENT_MODELS = [
  {
    key: 'advisory',
    title: 'Advisory',
    caption: 'Independent counsel for decisions that matter',
    text: 'Studies, assessments, strategies and roadmaps that give leadership the clarity to decide and the plan to act.',
    expect: ['A defined question and scope', 'Evidence-based findings', 'Clear, prioritised recommendations'],
    services: ['information-technology-consultancy', 'project-development-consultancy', 'marketing-consultancy-and-studies', 'administrative-consultancy-and-studies'],
  },
  {
    key: 'delivery',
    title: 'Project delivery',
    caption: 'Defined scope, accountable delivery',
    text: 'Projects delivered end to end against an agreed scope, timeline and standard — from websites to system implementations.',
    expect: ['A fixed scope and milestone plan', 'A single accountable lead', 'Documented handover'],
    services: ['network-websites-designing', 'computer-software-consultancy', 'project-development-consultancy'],
  },
  {
    key: 'managed',
    title: 'Managed services',
    caption: 'Ongoing operations, run to standard',
    text: 'Continuous operations — care centres, call centres and administrative support — run against agreed service levels.',
    expect: ['Agreed service levels', 'Regular performance reporting', 'Continuous improvement cycles'],
    services: ['agents-care-centre', 'call-centers-services', 'administrative-services-businessmen-services'],
  },
] as const;

export const COMMITMENTS = [
  'A clear scope before any work begins',
  'One accountable point of contact',
  'Documented decisions and deliverables',
  'Confidentiality by default',
  'Regular, honest progress reporting',
] as const;

export const VALUES = [
  { title: 'Integrity', text: 'We say what we will do, and we do what we say.' },
  { title: 'Clarity', text: 'Simple language, transparent plans, no hidden complexity.' },
  { title: 'Excellence', text: 'A consistent standard of quality, in the visible and the invisible.' },
  { title: 'Partnership', text: 'Your objectives become our objectives for as long as we work together.' },
] as const;
