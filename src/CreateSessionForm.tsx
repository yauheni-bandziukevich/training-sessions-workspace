import { useRef, useState, type FormEvent } from 'react';
import { parseLocalStart } from './trainingSessionHelpers';
import type { TrainingSession, TrainingSessionsApi } from './trainingSessionsApi';

const titleSegmenter =
  typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : undefined;

export function CreateSessionForm({
  api,
  onSaved,
}: {
  api: TrainingSessionsApi;
  onSaved: (session: TrainingSession) => void;
}) {
  const titleInput = useRef<HTMLInputElement>(null);
  const startInput = useRef<HTMLInputElement>(null);
  const saving = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; start?: string }>({});
  const [saveFailed, setSaveFailed] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const titleField = titleInput.current;
    const startField = startInput.current;
    if (saving.current || !titleField || !startField) return;

    const title = titleField.value.trim();
    const titleLength = [...(titleSegmenter?.segment(title) ?? title)].length;
    const start = parseLocalStart(startField.valueAsNumber);
    const titleError =
      titleLength < 3 || titleLength > 80 ? 'Enter a title with 3 to 80 characters.' : undefined;
    const startError =
      !start || start.getTime() <= Date.now()
        ? 'Enter a valid future start date and time.'
        : undefined;

    setErrors({ title: titleError, start: startError });
    setSaveFailed(false);
    if (titleError || !start || startError) {
      (titleError ? titleField : startField).focus();
      return;
    }

    saving.current = true;
    setIsSaving(true);
    try {
      onSaved(await api.createSession({ title, startsAt: start.toISOString() }));
    } catch {
      setSaveFailed(true);
    } finally {
      saving.current = false;
      setIsSaving(false);
    }
  }

  return (
    <form id="create-session" aria-labelledby="create-session-heading" onSubmit={submit} noValidate>
      <h2 id="create-session-heading">New session</h2>
      <p>
        <label htmlFor="session-title">Title</label>
        <br />
        <input
          id="session-title"
          name="title"
          ref={titleInput}
          autoComplete="off"
          required
          disabled={isSaving}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'title-error' : undefined}
        />
        <span id="title-error" role="status" style={{ display: 'block' }}>
          {errors.title}
        </span>
      </p>
      <p>
        <label htmlFor="session-start">Start date and time</label>
        <br />
        <input
          id="session-start"
          name="startsAt"
          type="datetime-local"
          ref={startInput}
          autoComplete="off"
          required
          disabled={isSaving}
          aria-invalid={Boolean(errors.start)}
          aria-describedby={errors.start ? 'start-error' : undefined}
        />
        <span id="start-error" role="status" style={{ display: 'block' }}>
          {errors.start}
        </span>
      </p>
      {saveFailed ? <p role="alert">Couldn’t save the session. Try saving again.</p> : null}
      <button type="submit" disabled={isSaving}>
        Save session
      </button>
      <span role="status">{isSaving ? ' Saving…' : null}</span>
    </form>
  );
}
