import React from 'react';
import {render} from '@testing-library/react';
import ForecastHeader from './index';
import {countTime} from '../../../utils/date.js';

test('only a later live forecast shows both the forecast and feed clocks', () => {
  const zone = 'Australia/Melbourne';
  const feed = '2026-12-13T10:00:03Z';
  const update = '2026-12-14T00:06:40Z';
  const props = {
    forecast: {termCode: '2026vic'},
    timeZone: zone,
    mode: 'live',
  };
  const {container, rerender} = render(
    <ForecastHeader {...props} sourceTime={feed} />
  );
  expect(container).toHaveTextContent('Count observation');
  expect(container).not.toHaveTextContent('Results feed');
  rerender(<ForecastHeader {...props} sourceTime={update} feedTime={feed} />);
  expect(container).toHaveTextContent(
    'Forecast as at ' + countTime(update, zone)
  );
  expect(container).toHaveTextContent(
    'Results feed · ' + countTime(feed, zone)
  );
  expect(container).not.toHaveTextContent('Count observation');
});
