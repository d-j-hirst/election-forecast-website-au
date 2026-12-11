import React from 'react';
import {act, fireEvent, render, screen, within} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import VictorianLiveAdjustments from './VictorianLiveAdjustments';
import {getSeatUrl} from 'utils/seaturls';

const original = '2026-12-01T14:30:03+11:00';
const confirmed = '2026-12-02T17:00:00+11:00';
const times = {sharedThreeCandidateCounts: confirmed};
const title = 'Model adjustments and notes';
const tree = (sourceTime, seat, confirmedTimes) => (
  <MemoryRouter>
    <VictorianLiveAdjustments
      sourceTime={sourceTime}
      seat={seat}
      confirmedTimes={confirmedTimes}
      seatLink={name => '/seat/2026vic/live/' + getSeatUrl(name)}
    />
  </MemoryRouter>
);
const button = name => screen.getByRole('button', {name});
const close = () => fireEvent.click(button('Collapse forecast notes'));
const open = () => fireEvent.click(button('Show forecast notes'));

beforeEach(() => localStorage.clear());

test('dates the existing adjustments and folds the seat links together with the description', () => {
  const view = render(tree('2026-11-28T16:50:00Z'));
  expect(screen.queryByRole('region')).toBeNull();
  view.rerender(tree('2026-11-28T16:50:01Z'));
  const box = screen.getByRole('region', {name: title});
  expect(within(box).getByRole('heading', {name: title})).toBeVisible();
  expect(within(box).queryByRole('link', {name: 'Albert Park'})).toBeNull();
  const toggle = button(
    'Show more about Corrected matching with past independent vote'
  );
  expect(toggle.closest('li').querySelector('time')).toHaveTextContent(
    /3:50 am,/i
  );
  fireEvent.click(toggle);
  expect(within(box).getByRole('link', {name: 'Albert Park'})).toHaveAttribute(
    'href',
    '/seat/2026vic/live/albert-park'
  );
  expect(within(box).getByText(/down from 14.4% to 5.7%/)).toBeVisible();
  fireEvent.click(toggle);
  expect(within(box).queryByRole('link', {name: 'Albert Park'})).toBeNull();
});

test('filters the seat notes and keeps the same panel title on a notes-only page', () => {
  const view = render(tree(original));
  expect(screen.getByRole('separator')).toBeVisible();
  view.rerender(tree(original, 'Melton'));
  expect(screen.getByRole('region', {name: title})).toBeVisible();
  expect(screen.getByRole('heading', {name: 'Other notes:'})).toBeVisible();
  expect(screen.queryByRole('separator')).toBeNull();
  const note = button(
    'Show more about Fewer preferences reached Labor in Melton'
  );
  expect(note.closest('li').querySelector('time')).toBeNull();
  expect(screen.queryByText(/times are in Melbourne time/)).toBeNull();
  fireEvent.click(note);
  expect(screen.getByText(/In the election-day Liberal-Labor/)).toBeVisible();
  expect(screen.getByRole('link', {name: 'Melton'})).toBeVisible();
});

test('announces only confirmed new entries, including after reload; opening the box marks their summaries seen', () => {
  const view = render(tree(original));
  close();
  expect(screen.queryByText(/\d+ new/)).toBeNull();
  view.rerender(tree(confirmed));
  expect(screen.queryByText(/\d+ new/)).toBeNull();
  view.rerender(tree(confirmed, undefined, times));
  expect(screen.getByText('3 new')).toBeVisible();
  view.unmount();
  render(tree(confirmed, undefined, times));
  expect(screen.getByText('3 new')).toBeVisible();
  open();
  const rows = screen.getAllByRole('listitem');
  expect(rows[0]).toHaveTextContent(
    'Preference splits from Williamstown and Ivanhoe'
  );
  expect(rows[1]).toHaveTextContent('Emerging Party threshold');
  expect(rows[2]).toHaveTextContent(
    'Preference checks at early voting centres'
  );
  expect(rows[0].querySelector('time')).toHaveAttribute('datetime', confirmed);
  // Reading the summaries clears the badge across visits with every detail folded.
  close();
  expect(screen.queryByText(/\d+ new/)).toBeNull();
  open();
  fireEvent.click(within(rows[1]).getByRole('button'));
  expect(within(rows[1]).getByText('Many seats', {exact: false})).toBeVisible();
  expect(within(rows[1]).queryByRole('link')).toBeNull();
  expect(within(rows[0]).getByRole('button')).toHaveAttribute(
    'aria-expanded',
    'false'
  );
  close();
  expect(screen.queryByText(/\d+ new/)).toBeNull();
});

test('opening one seat marks only the entries printed there, even when several share a timestamp', () => {
  localStorage.setItem('2026vic:liveAdjustmentsCollapsed', 'true');
  const view = render(tree('2026-11-29T03:50:01+11:00', 'Kororoit'));
  expect(screen.getByText('1 new')).toBeVisible();
  open();
  close();
  view.rerender(tree('2026-11-29T03:50:01+11:00'));
  expect(screen.getByText('2 new')).toBeVisible();
  // A second tab opened Albert Park. The first tab updates its count.
  const key = '2026vic:liveAdjustmentsSeen:returning-independent-match';
  localStorage.setItem(key, '1');
  act(() => {
    window.dispatchEvent(new StorageEvent('storage', {key, newValue: '1'}));
  });
  expect(screen.getByText('1 new')).toBeVisible();
  open();
  view.rerender(tree(original));
  close();
  expect(screen.queryByText(/\d+ new/)).toBeNull();
});

test('shows the Broadmeadows Socialist Alliance change with its first confirmed forecast', () => {
  const time = '2026-12-09T21:15:00+11:00';
  const summary = 'Socialist Alliance preferences in Broadmeadows';
  const view = render(tree(time, 'Broadmeadows', times));
  expect(
    screen.queryByRole('button', {name: 'Show more about ' + summary})
  ).toBeNull();
  const confirmedTimes = {...times, broadmeadowsSocialistAlliance: time};
  view.rerender(tree(time, 'Broadmeadows', confirmedTimes));
  const item = screen
    .getByRole('button', {name: 'Show more about ' + summary})
    .closest('li');
  expect(item.querySelector('time')).toHaveAttribute('datetime', time);
  fireEvent.click(within(item).getByRole('button'));
  expect(within(item).getByText(/Sue Bolton/)).toBeVisible();
  view.rerender(tree(time, 'Preston', confirmedTimes));
  expect(
    screen.queryByRole('button', {name: 'Show more about ' + summary})
  ).toBeNull();
});

test('introduces completed transfers on the first package carrying the marker', () => {
  const summary = 'Show more about Preferences from completed distributions';
  const time = '2026-12-12T01:15:00Z';
  const view = render(tree(original, 'Melton', times));
  expect(screen.queryByRole('button', {name: summary})).toBeNull();
  // A model-only revision can keep the source time of the previous package.
  const active = {...times, completedExclusionTransfers: time};
  view.rerender(tree(original, 'Melton', active));
  const row = button(summary).closest('li');
  expect(row.querySelector('time')).toHaveAttribute('datetime', time);
  fireEvent.click(button(summary));
  expect(
    within(row).getByText(/outlast Liberal and face One Nation/)
  ).toBeVisible();
});

test('shows three-way transfer learning only when the new fit was used', () => {
  const time = '2026-12-12T02:00:00Z';
  const summary = 'Show more about Preferences with three candidates remaining';
  const pairOnly = {...times, completedExclusionTransfers: time};
  const view = render(tree(original, 'Preston', pairOnly));
  expect(screen.queryByRole('button', {name: summary})).toBeNull();
  const combined = {...pairOnly, threeWayExclusionTransfers: time};
  view.rerender(tree(original, 'Preston', combined));
  const row = button(summary).closest('li');
  expect(row.querySelector('time')).toHaveAttribute('datetime', time);
  fireEvent.click(button(summary));
  expect(within(row).getByText(/counted One Nation transfers/)).toBeVisible();
});
