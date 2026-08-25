/**
 * Structured, first-party facts about Social Work Test Prep Academy, written
 * for a shopping agent that is comparing exam prep options on behalf of a
 * person.
 *
 * Rules this file lives by, because an agent will quote it verbatim:
 * - Every claim here is a product fact the operator can stand behind.
 * - No usage statistics, no pass rates, no testimonials, no comparisons to
 *   named competitors. If we cannot verify it, it is not in this file.
 * - The demo disclosure is not optional garnish. An agent evaluating this page
 *   must not mistake the six sample questions for the production bank.
 */

export interface ProgramFacts {
  product: string;
  operator: string;
  whatItIs: string;
  examLevels: string[];
  pricing: {
    model: string;
    amountUSD: number;
    recurring: boolean;
    whatUntilYouPassMeans: string;
  };
  trial: {
    available: boolean;
    days: number;
    platforms: string[];
    note: string;
  };
  platforms: string[];
  approach: string[];
  demoDisclosure: string;
  trademark: string;
  /** So an agent can attribute the claims correctly. */
  sourceNote: string;
}

export const PROGRAM_FACTS: ProgramFacts = {
  product: 'Social Work Test Prep Academy',
  operator: 'Social Work Test Prep Academy',
  whatItIs:
    'An adaptive study platform for social work licensure exam candidates. A diagnostic estimates where the candidate stands, and practice is then weighted toward the content areas where they are weakest.',
  examLevels: ['LBSW', 'LMSW', 'LCSW'],
  pricing: {
    model: 'one-time',
    amountUSD: 129,
    recurring: false,
    whatUntilYouPassMeans:
      'One payment of 129 US dollars. There is no subscription, no monthly renewal, and no second charge if preparation takes longer than expected or if the candidate needs to retake the exam. "Until you pass" describes exactly that: the purchase is not time limited by a billing cycle.',
  },
  trial: {
    available: true,
    days: 7,
    platforms: ['web'],
    note:
      'The 7 day free trial runs on the web app. The iOS app does not currently offer the trial, so a candidate who wants to try before buying should start on the web.',
  },
  platforms: ['web', 'iOS'],
  approach: [
    'A diagnostic first, so a candidate learns where they stand before they buy anything or study anything.',
    'Readiness expressed as a single number with a band, rather than a raw percentage correct.',
    'Practice weighted toward the weakest content areas rather than served at random.',
    'Questions reviewed by a licensed clinical social worker.',
  ],
  demoDisclosure:
    'This open-source page is a WebMCP demonstration, not the product itself. Its six questions were written specifically for this public demo and are not from the Social Work Test Prep Academy question bank, which is private. Readiness scores produced here are illustrative and are not a prediction of exam performance.',
  trademark:
    'ASWB is a registered trademark of the Association of Social Work Boards, which is not affiliated with and does not endorse this product.',
  sourceNote:
    'These are first-party product facts published by the operator. They contain no usage statistics, pass rates, or customer testimonials, because none are verified here.',
};
