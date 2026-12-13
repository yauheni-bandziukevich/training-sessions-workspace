import { useEffect, useState } from 'react';
import type { TrainingSession, TrainingSessionsApi } from './trainingSessionsApi';

type ListResult = { status: 'error' } | { status: 'ready'; sessions: TrainingSession[] };

interface ListResponse {
  api: TrainingSessionsApi;
  attempt: number;
  result: ListResult;
}

export function useTrainingSessions(api: TrainingSessionsApi) {
  const [listResponse, setListResponse] = useState<ListResponse>();
  const [listAttempt, setListAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    function showResult(result: ListResult) {
      if (active) setListResponse({ api, attempt: listAttempt, result });
    }

    api.listSessions().then(
      (sessions) => showResult({ status: 'ready', sessions }),
      () => showResult({ status: 'error' }),
    );
    return () => {
      active = false;
    };
  }, [api, listAttempt]);

  const list =
    listResponse?.api === api && listResponse.attempt === listAttempt
      ? listResponse.result
      : undefined;

  function retryList() {
    setListAttempt((attempt) => attempt + 1);
  }

  function addSavedSession(session: TrainingSession) {
    setListResponse((current) => {
      if (current?.api !== api || current.result.status !== 'ready') return current;
      return {
        ...current,
        result: {
          status: 'ready',
          sessions: [session, ...current.result.sessions.filter(({ id }) => id !== session.id)],
        },
      };
    });
  }

  return { list, retryList, addSavedSession };
}
