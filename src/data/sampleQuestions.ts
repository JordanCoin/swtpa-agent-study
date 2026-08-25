import type { AnsweredQuestion } from '../diagnostic/types';

/**
 * ============================================================
 * SAMPLE DATA ONLY. NOT THE REAL SWTPA QUESTION BANK.
 * ============================================================
 *
 * These six items were written from scratch for this open-source demo so the
 * agent-driven loop can be exercised end to end in public. They are styled
 * after social work licensure practice questions but they are not drawn from,
 * derived from, or representative of the licensed SWTPA bank, which stays
 * private. Do not study from these. They exist to make the WebMCP tools
 * demonstrable.
 */
export const SAMPLE_QUESTIONS: AnsweredQuestion[] = [
  {
    id: 'sample-001',
    category: 'Human Development and Diversity',
    difficulty: 0.35,
    stem: 'A four year old who was fully toilet trained begins wetting the bed and asking for a bottle two weeks after the birth of a younger sibling. The parents are alarmed and ask the social worker what is wrong. Which response best reflects the social worker\'s understanding of child development?',
    options: [
      { key: 'A', text: 'Explain that temporary regression is a common response to a family change and help the parents respond with reassurance and routine.' },
      { key: 'B', text: 'Refer the child for a neurological evaluation to rule out an underlying medical cause.' },
      { key: 'C', text: 'Advise the parents to withhold attention when the behaviors occur so they are not reinforced.' },
      { key: 'D', text: 'Recommend that the parents delay any further discussion of the new sibling until the behaviors stop.' },
    ],
    correct: 'A',
    explanation:
      'Brief regression to earlier behaviors is a normative reaction to a significant family transition in early childhood. The social worker normalizes the response, then supports the parents in offering reassurance and predictable routine. A medical referral is premature without other indicators, withholding attention misreads the need driving the behavior, and avoiding the topic denies the child support.',
  },
  {
    id: 'sample-002',
    category: 'Human Development and Diversity',
    difficulty: 0.55,
    stem: 'A sixteen year old whose family immigrated three years ago tells the school social worker that they feel caught between their parents\' expectations and their friends\' way of life, and that they no longer know who they are. Which conceptualization is most useful for the social worker?',
    options: [
      { key: 'A', text: 'The adolescent is displaying oppositional behavior toward parental authority.' },
      { key: 'B', text: 'The adolescent is navigating identity formation alongside acculturative stress, both of which are expected developmental tasks in this context.' },
      { key: 'C', text: 'The adolescent is exhibiting early signs of a mood disorder that requires immediate referral.' },
      { key: 'D', text: 'The family is enmeshed and the adolescent should be supported in separating from them.' },
    ],
    correct: 'B',
    explanation:
      'Identity formation is the central adolescent task, and for a young person in an immigrant family it happens at the same time as acculturation, where family and peer cultural expectations pull in different directions. Naming both processes as expected supports the client without pathologizing the family or the adolescent.',
  },
  {
    id: 'sample-003',
    category: 'Assessment and Diagnosis',
    difficulty: 0.6,
    stem: 'A client presents three weeks after surviving a serious car crash, reporting intrusive memories, sleep disturbance, avoidance of driving, and feeling detached from their surroundings. There is no prior mental health history. Which is the most appropriate initial diagnostic consideration?',
    options: [
      { key: 'A', text: 'Posttraumatic stress disorder.' },
      { key: 'B', text: 'Generalized anxiety disorder.' },
      { key: 'C', text: 'Acute stress disorder.' },
      { key: 'D', text: 'Adjustment disorder with anxious mood.' },
    ],
    correct: 'C',
    explanation:
      'The symptom picture follows a qualifying traumatic event and has been present for three weeks, which falls inside the acute stress disorder window of three days to one month. Posttraumatic stress disorder requires symptoms persisting beyond one month. Generalized anxiety involves diffuse worry not tied to a single event, and adjustment disorder is reserved for stressors that do not meet the trauma criterion.',
  },
  {
    id: 'sample-004',
    category: 'Assessment and Diagnosis',
    difficulty: 0.45,
    stem: 'During an intake, a client says quietly that lately they have been thinking everyone would be better off without them. What should the social worker do FIRST?',
    options: [
      { key: 'A', text: 'Contact emergency services so the client can be evaluated for hospitalization.' },
      { key: 'B', text: 'Ask directly about suicidal thoughts, including any plan, intent, means, and prior attempts.' },
      { key: 'C', text: 'Reassure the client that many people have these thoughts and continue the intake.' },
      { key: 'D', text: 'Ask the client to sign a no harm contract before the session continues.' },
    ],
    correct: 'B',
    explanation:
      'A first step question asks what precedes everything else. The statement is a warning sign, not yet an assessed level of risk, so the social worker asks directly and specifically. Only that assessment tells you whether emergency intervention is warranted. Reassurance without assessment minimizes the disclosure, and no harm contracts do not establish safety and are not an assessment.',
  },
  {
    id: 'sample-005',
    category: 'Interventions and Case Management',
    difficulty: 0.5,
    stem: 'A client engaged in outpatient treatment has missed three consecutive sessions. When reached by phone, the client says they lost their housing last week and have been staying in their car. What is the social worker\'s best next step?',
    options: [
      { key: 'A', text: 'Discharge the client for nonattendance and offer to reopen the case when their situation is stable.' },
      { key: 'B', text: 'Continue the treatment plan as written and address the missed sessions at the next appointment.' },
      { key: 'C', text: 'Revise the plan with the client to prioritize housing and basic needs, and coordinate the referrals that supports.' },
      { key: 'D', text: 'Explore with the client whether the missed sessions reflect ambivalence about treatment.' },
    ],
    correct: 'C',
    explanation:
      'Basic survival needs take priority in the intervention hierarchy, and the plan is revised together with the client rather than for them. Discharge abandons a client in crisis, proceeding unchanged ignores what actually changed, and exploring ambivalence misattributes a concrete barrier to motivation.',
  },
  {
    id: 'sample-006',
    category: 'Professional Ethics and Values',
    difficulty: 0.4,
    stem: 'Six months after termination, a former client sends the social worker a friend request on social media along with a warm message thanking them for their help. How should the social worker proceed?',
    options: [
      { key: 'A', text: 'Accept the request, since the professional relationship has already ended.' },
      { key: 'B', text: 'Ignore the request entirely and take no further action.' },
      { key: 'C', text: 'Decline the request and, consistent with the practice social media policy, acknowledge the message professionally.' },
      { key: 'D', text: 'Accept the request but restrict the former client from seeing personal posts.' },
    ],
    correct: 'C',
    explanation:
      'Accepting creates a dual relationship and risks harm to a former client who may return to services. The social worker declines while still treating the person with respect, which is why silence is not the best answer either. Partial privacy settings do not undo the boundary crossing that accepting the connection creates.',
  },
];

/** The diagnostic serves the sample items in this fixed order. */
export const DIAGNOSTIC_ORDER: string[] = SAMPLE_QUESTIONS.map((q) => q.id);
