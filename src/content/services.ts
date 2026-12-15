/**
 * The nine official SPRAX GLOBAL services — names and order exactly as supplied.
 * Descriptive copy is DRAFT marketing content for client review: it describes
 * scope and intent only and makes no claims about history, clients or results.
 */

import type { RibbonFormId } from '../components/ribbon/forms';

export type PillarId = 'operations' | 'strategy' | 'technology';

export interface Pillar {
  id: PillarId;
  name: string;
  metal: 'navy' | 'gold' | 'silver';
  meaning: string;
  description: string;
}

export const PILLARS: Record<PillarId, Pillar> = {
  operations: {
    id: 'operations',
    name: 'Operations & Care',
    metal: 'navy',
    meaning: 'Depth & trust',
    description: 'Dependable, people-centred operations that keep customers, partners and leaders supported every day.',
  },
  strategy: {
    id: 'strategy',
    name: 'Strategy & Studies',
    metal: 'gold',
    meaning: 'Value',
    description: 'Research-led advisory that turns insight into decisions, plans and measurable value.',
  },
  technology: {
    id: 'technology',
    name: 'Technology',
    metal: 'silver',
    meaning: 'Precision',
    description: 'Technology, software and web capability delivered with exactness and care.',
  },
};

export interface Capability {
  title: string;
  text: string;
}

export interface Step {
  title: string;
  text: string;
}

export interface Service {
  slug: string;
  number: string;
  name: string;
  pillar: PillarId;
  form: RibbonFormId;
  short: string;
  summary: string;
  intro: string;
  capabilities: Capability[];
  process: Step[];
  outcomes: string[];
  audience: string[];
}

export const SERVICES: Service[] = [
  {
    slug: 'agents-care-centre',
    number: '01',
    name: 'Agents Care Centre',
    pillar: 'operations',
    form: 'halo',
    short: 'Dedicated care operations that keep your customers, agents and partners supported at every touchpoint.',
    summary:
      'A structured care centre that handles enquiries, follow-ups and resolutions on your behalf — with trained teams, clear protocols and consistent service standards.',
    intro:
      'Every interaction shapes how people experience your organisation. Our Agents Care Centre service establishes a dedicated care function — staffed, guided and governed to your standards — so that customers, field agents and partners receive timely, informed and courteous support. We design the operating model, the knowledge base and the escalation paths, then run them with discipline.',
    capabilities: [
      { title: 'Care centre setup', text: 'Operating model, roles, shift patterns and service levels designed around your demand.' },
      { title: 'Agent onboarding & knowledge', text: 'Training programmes, knowledge bases and guided responses that keep answers accurate.' },
      { title: 'Multichannel handling', text: 'Phone, email, chat and messaging coordinated through one managed queue.' },
      { title: 'Escalation & resolution', text: 'Defined escalation paths that route complex cases to the right owner, quickly.' },
      { title: 'Quality assurance', text: 'Interaction reviews, calibration sessions and coaching to keep standards consistent.' },
      { title: 'Reporting & insight', text: 'Regular reporting on volumes, response times and recurring issues — and what to do about them.' },
    ],
    process: [
      { title: 'Assess', text: 'We map enquiry types, volumes and the gaps in your current service.' },
      { title: 'Design', text: 'We define the care model, staffing, guidance and service-level targets.' },
      { title: 'Launch', text: 'We onboard the team, connect the channels and go live in controlled phases.' },
      { title: 'Refine', text: 'We monitor quality and feedback, and improve continuously.' },
    ],
    outcomes: ['Faster, more consistent responses', 'Clear visibility of customer needs', 'A care function that scales with demand'],
    audience: ['Organisations with growing customer bases', 'Businesses with agent or partner networks', 'Teams formalising an informal support function'],
  },
  {
    slug: 'information-technology-consultancy',
    number: '02',
    name: 'Information Technology Consultancy',
    pillar: 'technology',
    form: 'stack',
    short: 'Independent technology guidance that aligns infrastructure, systems and security with where your business is going.',
    summary:
      'We assess your technology landscape, define a pragmatic roadmap and guide implementation — so every IT investment supports a clear business outcome.',
    intro:
      'Technology decisions compound. The right architecture accelerates growth; the wrong one quietly taxes every team. Our information technology consultancy brings structure to those decisions — from infrastructure and cloud strategy to security posture and vendor selection — with recommendations grounded in your operations, your budget and your ambitions.',
    capabilities: [
      { title: 'Technology assessment', text: 'A clear view of your current systems, risks, costs and opportunities.' },
      { title: 'IT strategy & roadmap', text: 'A prioritised plan that links technology initiatives to business objectives.' },
      { title: 'Infrastructure & cloud', text: 'Guidance on hosting, networks, cloud adoption and resilience.' },
      { title: 'Cybersecurity posture', text: 'Practical reviews of controls, policies and awareness, with prioritised actions.' },
      { title: 'Vendor & solution selection', text: 'Structured requirements, evaluation criteria and impartial comparison.' },
      { title: 'Implementation oversight', text: 'Programme governance that keeps delivery on scope, on budget and on standard.' },
    ],
    process: [
      { title: 'Discover', text: 'We review your systems, teams, contracts and pain points.' },
      { title: 'Diagnose', text: 'We identify risks, inefficiencies and the opportunities that matter most.' },
      { title: 'Define', text: 'We build a costed, prioritised roadmap with clear ownership.' },
      { title: 'Deliver', text: 'We guide implementation and keep every initiative accountable.' },
    ],
    outcomes: ['Technology decisions made with clarity', 'Reduced operational and security risk', 'A roadmap leadership can act on'],
    audience: ['Growing businesses formalising their IT', 'Leadership teams planning digital investment', 'Organisations reviewing legacy systems'],
  },
  {
    slug: 'call-centers-services',
    number: '03',
    name: 'Call Centers Services',
    pillar: 'operations',
    form: 'signal',
    short: 'Professionally managed inbound and outbound call operations that represent your brand with clarity and care.',
    summary:
      'From customer service lines to outreach campaigns, we design and operate call centre services built on trained people, clear call flows and measured performance.',
    intro:
      'A voice on the line is often the most personal contact a customer has with your business. Our call centre services combine well-trained agents, thoughtful call flows and disciplined quality management to deliver conversations that resolve, inform and build confidence — for inbound support and outbound engagement alike.',
    capabilities: [
      { title: 'Inbound customer service', text: 'Enquiry handling, order support, complaints and information lines.' },
      { title: 'Outbound engagement', text: 'Follow-ups, appointment setting, surveys and campaign calling.' },
      { title: 'Call flows & scripting', text: 'Call journeys and scripts designed for clarity, compliance and tone.' },
      { title: 'Workforce planning', text: 'Staffing and scheduling matched to expected call volumes.' },
      { title: 'Call quality monitoring', text: 'Structured listening, scoring and coaching for consistent quality.' },
      { title: 'Performance reporting', text: 'Transparent reporting on service levels, outcomes and trends.' },
    ],
    process: [
      { title: 'Scope', text: 'We define call types, volumes, hours and the standards you expect.' },
      { title: 'Build', text: 'We prepare scripts, systems, teams and reporting.' },
      { title: 'Operate', text: 'We run the operation day to day against agreed service levels.' },
      { title: 'Improve', text: 'We analyse conversations and outcomes, and refine continuously.' },
    ],
    outcomes: ['Every call handled with consistency', 'Clear insight into customer conversations', 'Capacity that flexes with your campaigns'],
    audience: ['Businesses with high call volumes', 'Organisations launching outreach campaigns', 'Companies seeking extended service hours'],
  },
  {
    slug: 'network-websites-designing',
    number: '04',
    name: 'Network Websites Designing',
    pillar: 'technology',
    form: 'network',
    short: 'Websites and web platforms designed with intent — fast, secure, accessible and unmistakably yours.',
    summary:
      'We design and build websites that express your brand with precision and perform where it matters: speed, search visibility, accessibility and conversion.',
    intro:
      'Your website is often the first place your organisation is judged. We design web experiences that are clear in structure, considered in detail and engineered for performance — from corporate sites and service portals to landing pages and content platforms — built to be maintained and grown.',
    capabilities: [
      { title: 'Digital strategy & structure', text: 'Information architecture and user journeys shaped around your audiences.' },
      { title: 'Interface & visual design', text: 'Interfaces that translate your brand into a precise, premium digital language.' },
      { title: 'Responsive development', text: 'Fast, standards-based builds that work across devices and browsers.' },
      { title: 'Content & SEO foundations', text: 'Structured content, metadata and technical SEO from day one.' },
      { title: 'Accessibility & performance', text: 'Inclusive design practice and performance budgets built into delivery.' },
      { title: 'Hosting, care & evolution', text: 'Deployment, monitoring and continuous improvement after launch.' },
    ],
    process: [
      { title: 'Discover', text: 'We clarify goals, audiences, content and technical requirements.' },
      { title: 'Design', text: 'We shape structure, interface and visual language, then validate it.' },
      { title: 'Build', text: 'We develop, test and optimise across devices and browsers.' },
      { title: 'Launch & evolve', text: 'We deploy carefully, measure, and keep improving.' },
    ],
    outcomes: ['A website that reflects your standards', 'Faster, clearer journeys for visitors', 'A platform that is easy to grow'],
    audience: ['Organisations launching or repositioning a brand', 'Businesses replacing outdated websites', 'Teams needing landing pages or portals'],
  },
  {
    slug: 'project-development-consultancy',
    number: '05',
    name: 'Project Development Consultancy',
    pillar: 'strategy',
    form: 'ascent',
    short: 'From idea to implementation-ready plan — feasibility, structure and governance for projects that need to succeed.',
    summary:
      'We help shape new projects and ventures: testing feasibility, structuring plans, defining governance and guiding delivery so ambition becomes execution.',
    intro:
      'Strong projects are decided long before they are built. Our project development consultancy helps you test an idea against reality, define its scope and economics, and put in place the plan, governance and partners needed to deliver it — reducing uncertainty at every stage.',
    capabilities: [
      { title: 'Concept & feasibility studies', text: 'Market, technical and financial assessment of the opportunity.' },
      { title: 'Business case development', text: 'Clear cases for investment, with every assumption made explicit.' },
      { title: 'Project structuring & planning', text: 'Scope, phasing, milestones, budgets and resource plans.' },
      { title: 'Governance & risk', text: 'Decision frameworks, reporting cadences and risk registers.' },
      { title: 'Stakeholder coordination', text: 'Alignment across sponsors, suppliers and delivery teams.' },
      { title: 'Delivery assurance', text: 'Independent checkpoints that keep projects honest and on track.' },
    ],
    process: [
      { title: 'Explore', text: 'We frame the opportunity, objectives and constraints.' },
      { title: 'Validate', text: 'We test feasibility and build the evidence for a decision.' },
      { title: 'Structure', text: 'We define the plan, governance, budget and partners.' },
      { title: 'Guide', text: 'We support delivery with assurance at each milestone.' },
    ],
    outcomes: ['Decisions grounded in evidence', 'Plans that teams can execute', 'Risks identified before they become costs'],
    audience: ['Founders and investors evaluating ventures', 'Organisations launching major initiatives', 'Sponsors needing independent assurance'],
  },
  {
    slug: 'marketing-consultancy-and-studies',
    number: '06',
    name: 'Marketing Consultancy and Studies',
    pillar: 'strategy',
    form: 'lens',
    short: 'Research-led marketing strategy that clarifies your market, sharpens your positioning and focuses your investment.',
    summary:
      'We study markets, audiences and competitors, then translate the findings into positioning, messaging and plans that put your marketing budget to work.',
    intro:
      'Good marketing starts with understanding. Our marketing consultancy and studies combine structured research with strategic clarity — defining who you serve, how you are different and where to invest — so that every campaign and channel builds on solid ground.',
    capabilities: [
      { title: 'Market research & studies', text: 'Market sizing, trends and demand analysis for informed decisions.' },
      { title: 'Audience & customer insight', text: 'Surveys, interviews and segmentation to understand real needs.' },
      { title: 'Competitive analysis', text: 'A clear view of competitor positioning, offers and gaps.' },
      { title: 'Positioning & messaging', text: 'A distinct proposition, expressed consistently everywhere.' },
      { title: 'Go-to-market planning', text: 'Channel strategy, launch plans and budget allocation.' },
      { title: 'Measurement frameworks', text: 'KPIs and measurement plans that show what is working.' },
    ],
    process: [
      { title: 'Research', text: 'We gather evidence on your market, audiences and competitors.' },
      { title: 'Insight', text: 'We distil findings into the truths that should guide decisions.' },
      { title: 'Strategy', text: 'We define positioning, messaging, channels and priorities.' },
      { title: 'Activation', text: 'We support execution and measure what matters.' },
    ],
    outcomes: ['A clearer, more defensible position', 'Marketing spend aligned to opportunity', 'Shared understanding of your audience'],
    audience: ['Businesses entering new markets', 'Brands planning a launch or repositioning', 'Teams seeking evidence before investing'],
  },
  {
    slug: 'computer-software-consultancy',
    number: '07',
    name: 'Computer Software Consultancy',
    pillar: 'technology',
    form: 'module',
    short: 'Software guidance from requirements to rollout — choosing, designing and governing the systems your operations depend on.',
    summary:
      'We help you define requirements, select or design the right software, and govern its delivery and adoption — whether off-the-shelf, customised or built from scratch.',
    intro:
      'Software should fit the way your organisation works — not the other way around. Our computer software consultancy translates operational needs into clear requirements, evaluates solutions objectively, and oversees implementation, integration and adoption so that systems deliver their intended value.',
    capabilities: [
      { title: 'Requirements & process analysis', text: 'Functional and technical requirements grounded in real workflows.' },
      { title: 'Software selection', text: 'Objective evaluation of platforms, vendors and licensing models.' },
      { title: 'Solution architecture', text: 'Designs for custom or extended systems, integrations and data flows.' },
      { title: 'Implementation governance', text: 'Oversight of build, configuration, testing and release.' },
      { title: 'Integration & data migration', text: 'Planning for connected systems and clean, safe data transfer.' },
      { title: 'Adoption & training', text: 'Change support that helps teams use new systems with confidence.' },
    ],
    process: [
      { title: 'Understand', text: 'We study how work flows today and where software must help.' },
      { title: 'Specify', text: 'We document requirements, priorities and acceptance criteria.' },
      { title: 'Select or design', text: 'We evaluate options or architect the right solution.' },
      { title: 'Adopt', text: 'We govern delivery and support teams through the change.' },
    ],
    outcomes: ['Systems that fit your operations', 'Fewer costly surprises in delivery', 'Teams that use what is deployed'],
    audience: ['Organisations replacing or consolidating systems', 'Teams scoping custom software', 'Leaders overseeing ERP, CRM or platform projects'],
  },
  {
    slug: 'administrative-consultancy-and-studies',
    number: '08',
    name: 'Administrative Consultancy and Studies',
    pillar: 'strategy',
    form: 'order',
    short: 'Organisational studies and administrative advisory that bring structure, efficiency and accountability to how you operate.',
    summary:
      'We review structures, processes and policies, then design practical improvements — clearer roles, leaner workflows and governance that supports growth.',
    intro:
      'As organisations grow, the way they are run has to grow with them. Our administrative consultancy and studies examine how work actually happens — structures, procedures, policies and controls — and redesign them for clarity and efficiency, with documentation your teams can rely on.',
    capabilities: [
      { title: 'Organisational structure review', text: 'Roles, reporting lines and responsibilities designed for clarity.' },
      { title: 'Process mapping & improvement', text: 'Documented workflows with bottlenecks and duplication removed.' },
      { title: 'Policies & procedures', text: 'Practical manuals and standard operating procedures.' },
      { title: 'Governance frameworks', text: 'Delegations of authority, committees and decision rights.' },
      { title: 'Performance management', text: 'Objectives, KPIs and review cycles that drive accountability.' },
      { title: 'Administrative studies', text: 'Focused studies on efficiency, cost and capacity questions.' },
    ],
    process: [
      { title: 'Observe', text: 'We see how work really happens across teams and systems.' },
      { title: 'Analyse', text: 'We identify friction, risk and duplicated effort.' },
      { title: 'Redesign', text: 'We define structures, processes and policies that fit.' },
      { title: 'Embed', text: 'We document, train and help the change take hold.' },
    ],
    outcomes: ['Clear roles and accountabilities', 'More efficient day-to-day operations', 'Documented processes that scale'],
    audience: ['Growing organisations formalising structure', 'Leadership teams preparing for change', 'Entities reviewing efficiency and governance'],
  },
  {
    slug: 'administrative-services-businessmen-services',
    number: '09',
    name: 'Administrative Services - Businessmen Services',
    pillar: 'operations',
    form: 'mobius',
    short: 'Reliable administrative support for business owners and executives — handled with discretion, accuracy and care.',
    summary:
      'We take on the administrative workload that consumes leadership time — coordination, documentation, follow-ups and business support — so you can focus on decisions.',
    intro:
      'Business owners and executives carry a heavy administrative load: correspondence, documentation, scheduling, coordination and follow-up. Our administrative and businessmen services provide dependable, discreet support for these essentials — organised, tracked and handled to a professional standard.',
    capabilities: [
      { title: 'Business administration support', text: 'Day-to-day administrative tasks managed accurately and on time.' },
      { title: 'Documentation & records', text: 'Preparation, organisation and safekeeping of business documents.' },
      { title: 'Transaction follow-up', text: 'Tracking and following up on business applications and paperwork.' },
      { title: 'Executive coordination', text: 'Scheduling, correspondence and meeting coordination for leaders.' },
      { title: 'Business setup assistance', text: 'Support with the administrative steps of establishing or expanding a business.' },
      { title: 'Confidential handling', text: 'Clear protocols for privacy and discretion in everything we handle.' },
    ],
    process: [
      { title: 'Understand', text: 'We learn your priorities, routines and obligations.' },
      { title: 'Organise', text: 'We set up trackers, records and clear responsibilities.' },
      { title: 'Handle', text: 'We manage tasks and follow-ups to agreed standards.' },
      { title: 'Report', text: 'We keep you informed, simply and regularly.' },
    ],
    outcomes: ['More leadership time for decisions', 'Nothing important falls through the cracks', 'Organised, accessible records'],
    audience: ['Business owners and entrepreneurs', 'Executives and senior leaders', 'New and expanding businesses'],
  },
];

/** null prototype, so inherited names such as "constructor" are not slugs */
export const SERVICE_BY_SLUG: Record<string, Service> = Object.assign(Object.create(null), Object.fromEntries(SERVICES.map((s) => [s.slug, s])));

export const servicesInPillar = (p: PillarId) => SERVICES.filter((s) => s.pillar === p);

export const servicePath = (s: Service) => `/services/${s.slug}`;
