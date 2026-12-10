/**
 * The decision-guide wizard.
 *
 * Questions, options and recommendation rules are ported 1:1 from the
 * DCLogic class at the bottom of design-reference/DecisionGuide.dc.html, so
 * the live recommendation matches the approved behaviour exactly. Keep them
 * in sync if that design is revised.
 */

export type AnswerKey = 'team' | 'rules' | 'traffic' | 'audit' | 'custom';

export interface Option {
  value: string;
  label: string;
  desc: string;
}

export interface Question {
  key: AnswerKey;
  /** Short monospace tag shown above the question. */
  tag: string;
  question: string;
  hint: string;
  options: Option[];
}

export const QUESTIONS: Question[] = [
  {
    key: 'team',
    tag: 'Team',
    question: 'How big is the development team?',
    hint: 'Think now and over the next two years.',
    options: [
      { value: 'small', label: 'Small', desc: 'Under 15 developers, one product team' },
      { value: 'medium', label: 'Medium', desc: '15 to 50 developers, a few teams' },
      { value: 'large', label: 'Large', desc: 'Many teams releasing independently' },
    ],
  },
  {
    key: 'rules',
    tag: 'Rules',
    question: 'How complex are the business rules?',
    hint: 'Pricing, approvals, regulations, workflows.',
    options: [
      { value: 'simple', label: 'Mostly simple', desc: 'Forms, lists and reports' },
      { value: 'complex', label: 'Complex', desc: 'Rules that change and must be protected' },
    ],
  },
  {
    key: 'traffic',
    tag: 'Traffic',
    question: 'What does the traffic look like?',
    hint: 'Steady growth, or sudden rushes?',
    options: [
      { value: 'steady', label: 'Steady', desc: 'Predictable daily load' },
      { value: 'spiky', label: 'Spiky', desc: 'Sales, launches, unpredictable bursts' },
    ],
  },
  {
    key: 'audit',
    tag: 'Audit',
    question: 'Is a full audit history required?',
    hint: 'Finance, healthcare, legal disputes.',
    options: [
      { value: 'no', label: 'No', desc: 'Current state is enough' },
      { value: 'yes', label: 'Yes', desc: 'Every change must be traceable' },
    ],
  },
  {
    key: 'custom',
    tag: 'Custom',
    question: 'Do clients or regions need custom features?',
    hint: 'Different rules per customer or country.',
    options: [
      { value: 'no', label: 'No', desc: 'One product for everyone' },
      { value: 'yes', label: 'Yes', desc: 'Per-client or per-region behaviour' },
    ],
  },
];

export type Answers = Record<AnswerKey, string>;

export const DEFAULT_ANSWERS: Answers = {
  team: 'small',
  rules: 'complex',
  traffic: 'steady',
  audit: 'no',
  custom: 'no',
};

interface MainShape {
  main: string;
  tradeoff: string;
  pitch: string;
}

const MAINS: Record<string, MainShape> = {
  small: {
    main: 'Monolith or Modular Monolith',
    tradeoff: 'If the business grows very large, some modules may later need to become separate services.',
    pitch: 'Since your team is small and speed matters, we’ll start with one well-organised application divided into clear business areas — fast and affordable to build and run.',
  },
  medium: {
    main: 'Modular Monolith',
    tradeoff: 'All modules still release together, so very independent teams may eventually outgrow it.',
    pitch: 'We’ll build one application split into strongly separated business modules, so several teams can work in parallel without the cost of running many services.',
  },
  large: {
    main: 'Microservices + Event-Driven',
    tradeoff: 'It needs more infrastructure, monitoring and DevOps skill than a single application.',
    pitch: 'We’ll split the platform into independent services that talk through events, so each team can release and scale its own part.',
  },
};

export interface Recommendation {
  main: string;
  inside: string;
  extras: string[];
  tradeoff: string;
  pitch: string;
}

export function recommend(a: Answers): Recommendation {
  const m = MAINS[a.team] ?? MAINS.small!;
  const extras: string[] = [];
  let pitch = m.pitch;

  if (a.rules === 'complex') {
    pitch += ' Your business rules sit in a protected core, so vendors and technology can change without touching them.';
  }
  if (a.audit === 'yes') {
    extras.push('Event Sourcing + CQRS');
    pitch += ' Every change is recorded permanently, like a passbook.';
  }
  if (a.traffic === 'spiky') {
    extras.push(a.team === 'large' ? 'Serverless or Space-Based' : 'Serverless for bursts');
    pitch += ' Busy moments are handled by capacity that scales automatically.';
  }
  if (a.custom === 'yes') {
    extras.push('Microkernel plug-ins');
    pitch += ' Client-specific features are added as plug-ins without touching the core.';
  }

  return {
    main: m.main,
    // Complex rules alone no longer imply ports and adapters. A big team or
    // per-client features are what make a swap real enough to pay for; without
    // either, Tomato keeps the separation and drops the speculative interfaces.
    // Mirrors the DCLogic ternary in design-reference/DecisionGuide.dc.html.
    inside: a.rules === 'complex'
      ? (a.custom === 'yes' || a.team === 'large'
          ? 'Hexagonal or Clean, with DDD for boundaries'
          : 'Tomato or Clean, with DDD for boundaries')
      : 'Layered architecture',
    extras,
    tradeoff: m.tradeoff,
    pitch,
  };
}
