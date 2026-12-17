import {
  Alert,
  Badge,
  Button,
  NativeSelect,
  Paper,
  Text,
  Title,
  VisuallyHidden,
} from '@mantine/core';
import { useLayoutEffect, useRef, useState } from 'react';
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
  const [{ filter, saveAnnouncement }, setListView] = useState<{
    filter: StatusFilter;
    saveAnnouncement: string;
  }>({ filter: 'all', saveAnnouncement: '' });
  const [isFormOpen, setIsFormOpen] = useState(false);
  const pageHeading = useRef<HTMLHeadingElement>(null);
  const newSessionButton = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (saveAnnouncement && !isFormOpen) newSessionButton.current?.focus();
  }, [saveAnnouncement, isFormOpen]);

  const visibleSessions =
    list?.status === 'ready'
      ? list.sessions.filter((session) => matchesFilter(filter, session))
      : [];

  function handleSessionSaved(session: TrainingSession) {
    addSavedSession(session);
    setListView(({ filter: current }) =>
      matchesFilter(current, session)
        ? { filter: current, saveAnnouncement: 'Session saved.' }
        : { filter: 'all', saveAnnouncement: 'Session saved. Showing all sessions.' },
    );
    setIsFormOpen(false);
  }

  const listMessage = !list
    ? 'Loading sessions…'
    : list.status === 'ready' && visibleSessions.length === 0
      ? filter === 'all'
        ? 'No sessions yet.'
        : 'No scheduled sessions. Select All to see every session.'
      : '';

  return (
    <main className="sessions-workspace">
      <Title order={1} tabIndex={-1} ref={pageHeading}>
        Training sessions
      </Title>
      <VisuallyHidden role="status">{saveAnnouncement}</VisuallyHidden>
      {list?.status === 'error' ? (
        <Paper withBorder className="session-panel">
          <Alert color="red">Couldn’t load the sessions. Try again.</Alert>
          <Button
            type="button"
            size="md"
            mt="md"
            onClick={() => {
              pageHeading.current?.focus();
              retryList();
            }}
          >
            Retry
          </Button>
        </Paper>
      ) : null}
      {list?.status === 'ready' ? (
        <>
          <div className="sessions-toolbar">
            <NativeSelect
              id="session-status"
              label="Status"
              size="md"
              name="status"
              data={[
                { value: 'all', label: 'All' },
                { value: 'scheduled', label: 'Scheduled' },
              ]}
              value={filter}
              onChange={(event) => {
                const nextFilter = event.currentTarget.value === 'scheduled' ? 'scheduled' : 'all';
                setListView((current) => ({ ...current, filter: nextFilter }));
              }}
            />
            {isFormOpen ? null : (
              <Button
                type="button"
                size="md"
                ref={newSessionButton}
                onClick={() => {
                  setListView((current) => ({ ...current, saveAnnouncement: '' }));
                  setIsFormOpen(true);
                }}
              >
                New session
              </Button>
            )}
          </div>
          {isFormOpen ? <CreateSessionForm api={api} onSaved={handleSessionSaved} /> : null}
        </>
      ) : null}
      <div role="status">
        {listMessage ? (
          <Paper withBorder className={!list ? 'session-panel sessions-loading' : 'session-panel'}>
            <Text c="gray.7">{listMessage}</Text>
          </Paper>
        ) : null}
      </div>
      {visibleSessions.length > 0 ? (
        <Paper
          component="ul"
          role="list"
          aria-label="Sessions"
          withBorder
          className="sessions-list"
        >
          {visibleSessions.map((session) => (
            <li className="session-row" key={session.id}>
              <Text fw={600}>{session.title}</Text>
              <Badge
                variant="light"
                color={session.status === 'scheduled' ? 'blue' : 'gray'}
                tt="none"
              >
                {statusLabels[session.status]}
              </Badge>
              <Text component="time" dateTime={session.startsAt} c="gray.7" size="sm">
                {formatSessionStart(session.startsAt)}
              </Text>
            </li>
          ))}
        </Paper>
      ) : null}
    </main>
  );
}

export default App;
