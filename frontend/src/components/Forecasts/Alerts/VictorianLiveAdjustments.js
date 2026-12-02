import React, {useEffect, useState} from 'react';
import PropTypes from 'prop-types';
import Alert from 'react-bootstrap/Alert';
import {Link} from 'react-router-dom';

import InfoIcon from 'components/General/InfoIcon';
import {adjustments, notes} from 'config/victorianLiveAdjustments';
import useStoredBoolean from 'pages/Live/useStoredBoolean';
import styles from './VictorianLiveAnnouncement.module.css';

const title = 'Model adjustments and notes';
const seenPrefix = '2026vic:liveAdjustmentsSeen:';
const entries = [...adjustments, ...notes];
const forecastTime = new Intl.DateTimeFormat('en-AU', {
  timeZone: 'Australia/Melbourne',
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
});

function entriesFor(entries, cutoff, seat, confirmedTimes) {
  // A dated entry belongs to its historical snapshot. An update awaiting
  // confirmation gets its first effective timestamp from the published run.
  return entries
    .map(entry =>
      entry.effectiveFrom
        ? {...entry, time: confirmedTimes?.[entry.effectiveFrom]}
        : entry
    )
    .filter(entry => {
      if (seat && !entry.seats.includes(seat)) return false;
      if (entry.effectiveFrom) return Number.isFinite(Date.parse(entry.time));
      const start = entry.time || entry.visibleFrom;
      return !start || Date.parse(start) <= cutoff;
    });
}

function readSeenEntries() {
  try {
    return new Set(
      entries
        .filter(({id}) => localStorage.getItem(seenPrefix + id) === '1')
        .map(({id}) => id)
    );
  } catch {
    return new Set();
  }
}

// Each displayed summary counts as seen even if its details stay folded.
// Separate keys let two tabs record different seat pages without either
// overwriting what the reader saw in the other tab.
function useUnseenCount(visible, collapsed) {
  const [seen, setSeen] = useState(readSeenEntries);
  useEffect(() => {
    function onStorage(event) {
      if (event.key === null || event.key.startsWith(seenPrefix)) {
        setSeen(readSeenEntries());
      }
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const unseen = visible.filter(({id}) => !seen.has(id));
  useEffect(() => {
    if (collapsed || !unseen.length) return;
    try {
      unseen.forEach(({id}) => localStorage.setItem(seenPrefix + id, '1'));
    } catch {
      // Readers with storage disabled can still dismiss the badge on this visit.
    }
    setSeen(previous => new Set([...previous, ...unseen.map(({id}) => id)]));
  }, [collapsed, unseen]);
  return unseen.length;
}

function AdjustmentRow({entry, seatLink}) {
  const [expanded, setExpanded] = useState(false);
  const {id, time, seats, summary, text} = entry;
  return (
    <li className="mt-1">
      <div className={styles.adjustmentRow}>
        <span>
          {time && (
            <>
              <time dateTime={time}>
                {forecastTime.format(new Date(time))},
              </time>{' '}
            </>
          )}
          {summary}
        </span>
        <button
          type="button"
          className="btn btn-secondary btn-sm py-0"
          aria-label={`Show ${expanded ? 'less' : 'more'} about ${summary}`}
          aria-expanded={expanded}
          aria-controls={'detail-' + id}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? 'Show less' : 'Show more'}
        </button>
      </div>
      <div
        className={styles.adjustmentDetails}
        id={'detail-' + id}
        hidden={!expanded}
      >
        <div>
          <strong>Most impacted seats:</strong>{' '}
          {seats.length
            ? seats.map((name, index) => (
                <React.Fragment key={name}>
                  {index > 0 && (index === seats.length - 1 ? ' and ' : ', ')}
                  <Link to={seatLink(name)}>{name}</Link>
                </React.Fragment>
              ))
            : 'Many seats'}
        </div>
        <p>{text}</p>
      </div>
    </li>
  );
}

AdjustmentRow.propTypes = {
  entry: PropTypes.shape({
    id: PropTypes.string.isRequired,
    time: PropTypes.string,
    seats: PropTypes.arrayOf(PropTypes.string).isRequired,
    summary: PropTypes.string.isRequired,
    text: PropTypes.string.isRequired,
  }).isRequired,
  seatLink: PropTypes.func.isRequired,
};

function entryList(entries, seatLink) {
  return (
    <ul className="mb-0 ps-3">
      {entries.map(entry => (
        <AdjustmentRow key={entry.id} entry={entry} seatLink={seatLink} />
      ))}
    </ul>
  );
}

export default function VictorianLiveAdjustments({
  sourceTime,
  seat,
  seatLink,
  confirmedTimes,
}) {
  const [collapsed, setCollapsed] = useStoredBoolean(
    '2026vic:liveAdjustmentsCollapsed'
  );
  const cutoff = Date.parse(sourceTime);
  const changes = entriesFor(adjustments, cutoff, seat, confirmedTimes);
  const otherNotes = entriesFor(notes, cutoff, seat, confirmedTimes);
  const unseen = useUnseenCount([...changes, ...otherNotes], collapsed);
  if (!changes.length && !otherNotes.length) return null;
  return (
    <Alert
      variant="info"
      role="region"
      aria-label={title}
      className={styles.announcement}
      dismissible={!collapsed}
      closeLabel="Collapse forecast notes"
      onClose={() => setCollapsed(true)}
    >
      <div className={styles.announcementHeader}>
        <InfoIcon inactive />
        <h2 className="m-0 fs-5">
          {title}
          {collapsed && unseen > 0 && (
            <span className="badge rounded-pill bg-primary ms-2">
              {unseen} new
            </span>
          )}
        </h2>
        {collapsed && (
          <button
            type="button"
            aria-label="Show forecast notes"
            aria-expanded={false}
            aria-controls="live-adjustments-details"
            className={styles.reopen}
            onClick={() => setCollapsed(false)}
          >
            <span aria-hidden="true">▼</span>
          </button>
        )}
      </div>
      <div id="live-adjustments-details" hidden={collapsed}>
        {changes.length > 0 && (
          <>
            <p className="text-center small">
              Forecast update times are in Melbourne time.
            </p>
            {entryList(changes, seatLink)}
          </>
        )}
        {otherNotes.length > 0 && (
          <>
            {changes.length > 0 && <hr />}
            <h3 className="h6">Other notes:</h3>
            {entryList(otherNotes, seatLink)}
          </>
        )}
      </div>
    </Alert>
  );
}

VictorianLiveAdjustments.propTypes = {
  sourceTime: PropTypes.string.isRequired,
  confirmedTimes: PropTypes.objectOf(PropTypes.string),
  seat: PropTypes.string,
  seatLink: PropTypes.func.isRequired,
};
