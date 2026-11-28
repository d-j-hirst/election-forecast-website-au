import {displayPartyCode} from './partyAliases';
import {jsonMap} from './jsonmap.js';

const isKnownParty = party => {
  return [
    'alp',
    'grn',
    'kap',
    'lnp',
    'lnpx',
    'nat',
    'lib',
    'on',
    'oth',
    'uap',
    'ca',
    'sab',
    'sff',
    'vs',
    'ind',
    'indx',
  ].some(el => el === party.toLowerCase());
};

export const partyCategory = party => {
  const sp = standardiseParty(party).toLowerCase();
  if (sp === 'vs') return -3;
  if (sp === 'grn') return -2;
  if (sp === 'alp') return -1;
  if (sp === 'kap') return 1;
  if (sp === 'lnp') return 2;
  if (sp === 'lnpx') return 2;
  if (sp === 'lib') return 2;
  if (sp === 'nat') return 2;
  if (sp === 'on') return 3;
  if (sp === 'uap') return 3;
  return 0;
};

export const standardiseParty = (party, forecast) => {
  if (typeof party !== 'string') party = jsonMap(forecast.partyAbbr, party);
  party = displayPartyCode(party);
  if (!isKnownParty(party)) party = 'oth';
  return party.toLowerCase();
};

export const partyColorClass = (party, forecast) => {
  let sParty = standardiseParty(party);
  if (sParty === 'lnpx') sParty = 'lnp';
  if (sParty === 'ca') sParty = 'on';
  if (sParty === 'sab') sParty = 'on';
  if (sParty === 'sff') sParty = 'kap';
  return sParty;
};

// The feed can label the emerging independent IND, just like a named
// independent. Use the separate badge colour for that candidate category.
export const seatHistoryColourClass = (id, party) =>
  Number(id) === -2 ? 'indx' : partyColorClass(party || 'OTH');

export const bgClass = (party, forecast) => {
  party = partyColorClass(party, forecast);
  return party.toLowerCase() + '-bg';
};

export const midBgClass = (party, forecast) => {
  party = partyColorClass(party, forecast);
  return party.toLowerCase() + '-bg-mid';
};

export const lightBgClass = (party, forecast) => {
  party = partyColorClass(party, forecast);
  return party.toLowerCase() + '-bg-light';
};

export const xLightBgClass = (party, forecast) => {
  party = partyColorClass(party, forecast);
  return party.toLowerCase() + '-bg-xlight';
};

export const xxLightBgClass = (party, forecast) => {
  party = partyColorClass(party, forecast);
  return party.toLowerCase() + '-bg-xxlight';
};

export const xxxLightBgClass = (party, forecast) => {
  party = partyColorClass(party, forecast);
  return party.toLowerCase() + '-bg-xxxlight';
};
