// Use the first forecast time covered by an entry, in Melbourne time. Keep
// its ID when editing the wording so returning readers retain their seen state.
// A change affecting many seats can appear in the statewide list with no links.
export const adjustments = [
  {
    id: 'three-way-exclusion-transfers',
    effectiveFrom: 'threeWayExclusionTransfers',
    seats: ['Melton', 'Eureka', 'Pascoe Vale', 'Preston', 'Greenvale'],
    summary: 'Preferences with three candidates remaining',
    text: 'Where several districts have distributed votes from the same party to the same three remaining candidates, the forecast now uses those counts to estimate who will reach the final two elsewhere. For example, in Pascoe Vale and Preston, the counted One Nation transfers make Liberal more likely to face the Greens. The forecast also corrects a booth estimate that gave too few Victorian Socialists preferences to Labor against Liberal.',
  },
  {
    id: 'completed-exclusion-transfers',
    effectiveFrom: 'completedExclusionTransfers',
    seats: ['Melton', 'Eureka', 'Broadmeadows'],
    summary: 'Preferences from completed distributions',
    text: 'Transfers from completed distributions are used to estimate how preferences will flow in seats still being counted. More One Nation voters prefer Liberal to Labor than the forecast previously estimated, and the completed counts give the model more confidence in strong preference flows to the Greens. In Melton, this means fewer of the voters who preferred Labor to Liberal are expected to go to One Nation while all three are still in the count. That makes Labor more likely to outlast Liberal and face One Nation, giving One Nation a better chance of winning.',
  },
  {
    id: 'broadmeadows-socialist-alliance',
    effectiveFrom: 'broadmeadowsSocialistAlliance',
    seats: ['Broadmeadows'],
    summary: 'Socialist Alliance preferences in Broadmeadows',
    text: 'The forecast now uses Sue Bolton’s previous results in Wills and Pascoe Vale to estimate where her Socialist Alliance voters in Broadmeadows will direct their preferences. Those counts suggest her voters are more likely than other voters grouped under Others to prefer the Greens to Labor. This increases the Greens’ chance of reaching the final two. Bolton’s first preferences are still included in Others.',
  },
  {
    id: 'shared-three-candidate-counts',
    effectiveFrom: 'sharedThreeCandidateCounts',
    seats: ['Broadmeadows', 'Essendon', 'Laverton', 'Preston'],
    summary: 'Preference splits from Williamstown and Ivanhoe',
    text: 'The three-candidate-preferred splits measured in Williamstown and Ivanhoe are now used as evidence for flows between those three parties in other seats. Since the model’s prior evidence is weak, this has a substantial effect, increasing the Greens’ chance of winning in a number of seats, especially Broadmeadows.',
  },
  {
    id: 'emerging-party-threshold',
    effectiveFrom: 'sharedThreeCandidateCounts',
    seats: [],
    summary: 'Emerging Party threshold',
    text: 'A bug where Others votes were allocated to Emerging Party even when none of the parties present could reach the threshold needed to qualify for that category was fixed. This did not have any significant impact on win chances, but did affect first preference projections. Emerging Party no longer appears in most seats and the distributions for generic Others votes are now narrower and more symmetrical.',
  },
  {
    id: 'early-voting-centre-checks',
    effectiveFrom: 'sharedThreeCandidateCounts',
    seats: ['Benambra'],
    summary: 'Preference checks at early voting centres',
    text: 'The model’s check for unusual preference flows in EVCs only compared them with other EVCs, resulting in false positives. This especially affected Benambra, where a recheck update caused the preference flows in the two EVCs to diverge, resulting in both EVCs being corrected in the model. The check now compares EVCs against ordinary booths as well. This removes the correction from the unchanged EVC and applies only a small, low-confidence correction in the changed EVC, in about one quarter of simulations.',
  },
  {
    id: 'independent-preference-flows',
    time: '2026-12-01T09:00:03+11:00',
    seats: ['Benambra'],
    summary: 'Left party preference flows with independents',
    text: 'The model now uses past preference counts to better project how Greens and Victorian Socialists voters would assign preferences in contests including an independent. In Benambra, this means more Greens and Victorian Socialists votes are projected to go directly to the independent, reducing One Nation’s chance of getting into the final pairing. This actually decreases the independent’s win chance somewhat as the matchup with One Nation would likely be more favourable.',
  },
  {
    id: 'declaration-preference-checks',
    time: '2026-11-30T15:15:02+11:00',
    seats: ['Benambra'],
    summary: 'Checks on declaration vote preference flows',
    text: 'The model now checks postal and other declaration counts for unusual preference flows. It then applies a correction to the two-candidate-preferred result in a proportion of simulations based on how likely it is for the count to eventually be revised. A similar correction was already applied for ordinary booth votes. In this case the postal two-candidate-preferred count was flagged as likely to be corrected, which was confirmed by updated feed data shortly afterwards.',
  },
  {
    id: 'socialist-vote-categories',
    time: '2026-11-29T12:30:02+11:00',
    seats: ['Preston'],
    summary: 'Revised Victorian Socialists estimates',
    text: 'The forecast now uses information from other districts to project how well parties do in different vote categories compared to expectations. This more accurately projects the Victorian Socialists vote, which is significantly lower in postal votes than in ordinary election-day votes. An accompanying change adjusted the preference flow from Liberals to be somewhat less favourable to the Victorian Socialists. Both changes reduced the already small chance of the Victorian Socialists winning seats such as Preston.',
  },
  {
    id: 'socialists-modelled-separately',
    time: '2026-11-29T03:50:01+11:00',
    seats: ['Preston', 'Williamstown', 'Thomastown', 'Greenvale'],
    summary: 'Victorian Socialists modelled separately',
    text: 'Victorian Socialists candidates are now modelled and displayed separately from the generic Others category. This means that their past strong preference flows to the Greens and then Labor are better represented, increasing the chance of the Greens reaching the top two in some seats and increasing Labor’s chances of winning seats where the counted results had the wrong final pairing.',
  },
  {
    id: 'local-preference-flows',
    time: '2026-11-29T03:50:01+11:00',
    seats: ['Kororoit'],
    summary: 'More weight on same-seat preferences',
    text: 'The model previously did not put enough weight on results in the same district when allocating preferences in remaining locations where only first preferences were available. In Kororoit, using local preferences significantly increased the Liberal win chance as they received a greater flow of preferences than in other comparable seats. This projection was confirmed by later counting.',
  },
  {
    id: 'returning-independent-match',
    time: '2026-11-29T03:50:01+11:00',
    seats: ['Albert Park'],
    summary: 'Corrected matching with past independent vote',
    text: 'There was a bug in the way some returning independents were matched with their past votes, causing the independent first preference vote to be overestimated. Fixing this brought the projected independent first preference vote down from 14.4% to 5.7%.',
  },
];

// Notes explain current contests. An optional start time keeps a note off earlier
// forecasts while leaving its heading undated. Remove the note when it no longer applies.
export const notes = [
  {
    id: 'melton-labor-preferences',
    visibleFrom: '2026-12-01T14:30:03+11:00',
    seats: ['Melton'],
    summary: 'Fewer preferences reached Labor in Melton',
    text: 'In the election-day Liberal-Labor two-candidate-preferred count, Labor received fewer preferences than expected from the counted first-preference votes, which limits the preferences available for them to catch up to Liberal or One Nation compared to what one would usually expect. As a result, the model projects that Labor will most likely struggle to reach the final pairing despite the significant proportion of Greens votes. If Labor does not reach the final pairing, the Liberal should easily beat One Nation.',
  },
];
