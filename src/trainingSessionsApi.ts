export type TrainingSessionStatus = 'scheduled' | 'completed';

export interface CreateTrainingSessionInput {
  title: string;
  startsAt: string;
}

export interface TrainingSession extends CreateTrainingSessionInput {
  id: string;
  status: TrainingSessionStatus;
}

export interface TrainingSessionsApi {
  listSessions(): Promise<TrainingSession[]>;
  createSession(input: CreateTrainingSessionInput): Promise<TrainingSession>;
}

interface MockOptions {
  delayMs?: number;
  failFirstList?: boolean;
  failFirstCreate?: boolean;
}

export function createMockTrainingSessionsApi({
  delayMs = 350,
  failFirstList = false,
  failFirstCreate = false,
}: MockOptions = {}): TrainingSessionsApi {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const sessions: TrainingSession[] = [
    {
      id: '1',
      title: 'Strength training',
      status: 'scheduled',
      startsAt: new Date(now + dayMs).toISOString(),
    },
    {
      id: '2',
      title: 'Mobility training',
      status: 'completed',
      startsAt: new Date(now - dayMs).toISOString(),
    },
  ];
  let nextId = sessions.length + 1;
  let shouldFailList = failFirstList;
  let shouldFailCreate = failFirstCreate;
  let pendingList: Promise<TrainingSession[]> | undefined;

  function delay(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, delayMs));
  }

  return {
    listSessions() {
      pendingList ??= delay()
        .then(() => {
          if (shouldFailList) {
            shouldFailList = false;
            throw new Error('Simulated list failure');
          }
          return sessions.map((session) => ({ ...session }));
        })
        .finally(() => {
          pendingList = undefined;
        });
      return pendingList;
    },
    async createSession(input) {
      const { title, startsAt } = input;
      const shouldFail = shouldFailCreate;
      shouldFailCreate = false;
      await delay();
      if (shouldFail) {
        throw new Error('Simulated create failure');
      }

      const session: TrainingSession = {
        id: String(nextId++),
        title,
        startsAt,
        status: 'scheduled',
      };
      sessions.push(session);
      return { ...session };
    },
  };
}

export default createMockTrainingSessionsApi();
