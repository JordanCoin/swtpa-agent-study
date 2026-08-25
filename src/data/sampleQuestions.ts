import type { AnsweredQuestion } from '../diagnostic/types';

/**
 * ============================================================
 * SAMPLE DATA ONLY. NOT THE REAL SWTPA QUESTION BANK.
 * ============================================================
 *
 * These six items, their explanations, and every per option rationale below
 * were written from scratch for this open-source demo so the agent-driven loop
 * can be exercised in public. They are styled after social work licensure
 * practice questions but they are not drawn from, derived from, or
 * representative of the licensed SWTPA bank, which stays private. Do not study
 * from these. They exist to make the WebMCP tools demonstrable.
 *
 * No rationale here is attributed to any named clinician.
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
    commonTrap: 'C',
    testingPoint:
      'Whether you can tell a normal developmental reaction from a problem that needs intervention. The exam rewards normalizing before pathologizing.',
    optionRationales: {
      A: 'This is keyed because it names the behavior as expected, then does something useful with that: reassurance plus routine. Notice it treats the parents as the intervention rather than sending the child somewhere. A four year old losing a skill for a few weeks after a new sibling arrives is textbook regression, not a new disorder.',
      B: 'Tempting because the change was sudden and the parents are alarmed, and ruling out a medical cause feels responsible. It breaks down on timing and context: the onset lines up exactly with a known stressor, and there are no other symptoms pointing anywhere medical. Sending a child for a neurological workup on this evidence medicalizes a normal reaction and raises the family\'s anxiety.',
      C: 'Tempting because behavioral principles are real and extinction is a legitimate technique for attention-maintained behavior. The trap is applying a behavior plan to a need. This child is asking for reassurance during a family upheaval. Withholding attention removes the thing that actually resolves regression, and it is the answer that sounds most technical while helping least.',
      D: 'Tempting because it reads as protecting the child from an upsetting topic. Avoidance is almost never keyed. Silence about the sibling leaves the child alone with the feeling that caused the regression, and it asks the family to pretend the central event is not happening.',
    },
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
    commonTrap: 'D',
    testingPoint:
      'Whether you can hold two normal processes at once, identity development and acculturation, instead of converting cultural conflict into pathology.',
    optionRationales: {
      A: 'Tempting because friction with parents is genuinely present, and "oppositional" is a familiar label for a teenager pushing back. It fails because the client is not described as defiant. They are describing confusion and being pulled in two directions. Reading distress as opposition puts the problem inside the adolescent and misses the cultural context entirely.',
      B: 'This is keyed because it names both processes at work and calls both expected. Identity formation is the developmental task of adolescence; acculturative stress is the predictable experience of a young person whose home culture and peer culture ask for different things. Framing it this way validates the client and keeps the family from being cast as the problem.',
      C: 'Tempting because "no longer know who they are" sounds like a symptom, and immediate referral feels cautious. Nothing in the vignette meets a mood disorder threshold: no duration, no functional impairment, no mood symptoms described. Reaching for a diagnosis on identity confusion alone pathologizes an ordinary adolescent experience.',
      D: 'Tempting because "enmeshment" is real family systems language and the parents clearly hold strong expectations. The trap is a cultural one. Strong family involvement is not enmeshment, and coaching an adolescent to separate from their family imposes one cultural norm about individuation. That is the answer most likely to harm the client.',
    },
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
    commonTrap: 'A',
    testingPoint:
      'Whether you read the clock. Several trauma diagnoses share a symptom picture and are separated almost entirely by how long symptoms have lasted.',
    optionRationales: {
      A: 'Tempting, and the single most common wrong answer here, because every symptom listed is a posttraumatic stress symptom. The only thing ruling it out is time: three weeks. Posttraumatic stress disorder requires more than one month of symptoms. When a trauma item gives you a specific duration, that number is there to decide the answer, not to set the scene.',
      B: 'Tempting if you anchor on the anxiety symptoms and the sleep disturbance. It breaks on focus and duration. Generalized anxiety is diffuse worry across many domains lasting at least six months, not symptoms organized around one identifiable event three weeks ago. Here everything points back to the crash.',
      C: 'This is keyed because the presentation follows a qualifying traumatic event and sits inside the three day to one month window that defines acute stress disorder. Intrusion, avoidance, and the dissociative flavor of feeling detached all fit. Three weeks is the detail that selects this over posttraumatic stress disorder.',
      D: 'Tempting because the client is plainly struggling to adjust after a life event. Adjustment disorder is a residual category for stressors that do not meet the trauma criterion. A serious crash the client survived does meet it, so a trauma specific diagnosis takes precedence and adjustment disorder drops out.',
    },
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
    commonTrap: 'A',
    testingPoint:
      'The word FIRST. Every option here could appear somewhere in a competent response; only one can come before the others, and assessment almost always precedes action.',
    optionRationales: {
      A: 'Tempting because suicide risk feels urgent and calling for help looks like taking it seriously. It is out of order. You do not yet know whether there is a plan, intent, or means, so you cannot know that emergency services are warranted. Escalating before assessing can rupture the alliance at the exact moment the client took a risk by disclosing.',
      B: 'This is keyed because it is the step that has to come first. The client has given an indirect signal, and the social worker converts it into information by asking directly about thoughts, plan, intent, means, and history. Every other option depends on the answers. Asking directly does not plant the idea, which is the fear this item is quietly testing.',
      C: 'Tempting because normalizing can reduce shame and keep a client talking. Here it closes the subject instead of opening it, and moving on with the intake tells the client their disclosure was not important enough to stop for. Reassurance offered in place of assessment is the trap.',
      D: 'Tempting because safety planning is a real part of practice and the language sounds protective. A no harm contract is not an assessment and does not establish safety. Asking for a signature before you know the level of risk substitutes a document for clinical judgment.',
    },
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
    commonTrap: 'D',
    testingPoint:
      'Priority of needs, plus the word "with". Survival needs come before insight work, and plans are revised collaboratively.',
    optionRationales: {
      A: 'Tempting because attendance policies exist and three missed sessions would trigger one in many settings. Applying the policy here means closing a case at the moment of highest need, which is abandonment. Policy compliance is never keyed over client welfare when the reason for nonattendance is a crisis you have just learned about.',
      B: 'Tempting because continuity of treatment sounds like commitment to the work. The vignette exists to tell you something material changed. A plan written for a housed client no longer fits a client sleeping in their car, and waiting until the next appointment ignores information you already have.',
      C: 'This is keyed on two counts. Basic needs come before other treatment goals, and the revision happens with the client rather than being imposed. It also does something concrete by coordinating referrals rather than only acknowledging the problem.',
      D: 'Tempting because exploring ambivalence is a genuine and often correct clinical move when someone stops attending. It is wrong here because you already know the reason, and it is concrete. Turning a housing crisis into a motivation question relocates a structural barrier into the client, which is the error this item is built to catch.',
    },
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
    commonTrap: 'D',
    testingPoint:
      'Whether you can hold a boundary and the relationship at the same time. Ethics items usually key the answer that protects the client without treating them coldly.',
    optionRationales: {
      A: 'Tempting because termination did happen and the request seems harmless and kind. Obligations to former clients do not end at termination, and many clients return to services. Accepting creates a dual relationship and quietly forecloses the option of coming back to you as a client.',
      B: 'Tempting because declining to engage does avoid the dual relationship, and silence feels like the safe default. It is not keyed because it costs the former client something for no added protection. A person who reached out warmly is left with no response at all, which the exam treats as disrespectful when a professional acknowledgment was available.',
      C: 'This is keyed because it does both required things: it holds the boundary by declining, and it treats the person with respect by responding. It also names the mechanism, a practice social media policy, which turns an awkward personal judgment call into a consistent professional standard applied to everyone.',
      D: 'Tempting because it looks like a compromise and privacy controls feel like real risk management. Settings are not the issue. Accepting the connection is the boundary crossing, and restricting what they see afterward does not undo it. Answers that split the difference on a boundary question are usually distractors.',
    },
  },
];

/** The diagnostic serves the sample items in this fixed order. */
export const DIAGNOSTIC_ORDER: string[] = SAMPLE_QUESTIONS.map((q) => q.id);
