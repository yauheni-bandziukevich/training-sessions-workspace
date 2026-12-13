import { useState } from 'react';
import { CreateSessionForm } from './CreateSessionForm';
import { formatSessionStart, matchesFilter, type StatusFilter } from './trainingSessionHelpers';
import trainingSessionsApi, {
  type TrainingSession,
  type TrainingSessionStatus,
  type TrainingSessionsApi,
} from './trainingSessionsApi';
import { useTrainingSessions } from './useTrainingSessions';

const statusLabels: Record<TrainingSessionStatus, string> = {
  scheduled: 'Scheduled',
  completed: 'Completed',
};

function App({ api = trainingSessionsApi }: { api?: TrainingSessionsApi }) {
  const { list, retryList, addSavedSession } = useTrainingSessions(api);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);

  const visibleSessions =
    list?.status === 'ready'
      ? list.sessions.filter((session) => matchesFilter(filter, session))
      : [];

  function handleSessionSaved(session: TrainingSession) {
    addSavedSession(session);
    setFilter((current) => (matchesFilter(current, session) ? current : 'all'));
    setIsFormOpen(false);
  }

  return (
    <main style={{ maxWidth: '44rem', margin: '2rem auto', paddingInline: '1rem' }}>
      <h1>Training sessions</h1>
      {!list ? <p role="status">Loading sessions…</p> : null}
      {list?.status === 'error' ? (
        <div>
          <p role="alert">Couldn’t load the sessions. Try again.</p>
          <button type="button" onClick={retryList}>
            Retry
          </button>
        </div>
      ) : null}
      {list?.status === 'ready' ? (
        <>
          <p>
            <label htmlFor="session-status">Status</label>{' '}
            <select
              id="session-status"
              name="status"
              value={filter}
              onChange={(event) => {
                setFilter(event.target.value === 'scheduled' ? 'scheduled' : 'all');
              }}
            >
              <option value="all">All</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </p>
          {isFormOpen ? (
            <CreateSessionForm api={api} onSaved={handleSessionSaved} />
          ) : (
            <button type="button" onClick={() => setIsFormOpen(true)}>
              New session
            </button>
          )}
          {visibleSessions.length === 0 ? (
            <p role="status">No sessions to show.</p>
          ) : (
            <ul aria-label="Sessions" style={{ overflowWrap: 'anywhere' }}>
              {visibleSessions.map((session) => (
                <li key={session.id}>
                  <p>
                    <strong>{session.title}</strong>
                    <br />
                    {statusLabels[session.status]} ·{' '}
                    <time dateTime={session.startsAt}>{formatSessionStart(session.startsAt)}</time>
                  </p>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}
    </main>
  );
}

export default App;
