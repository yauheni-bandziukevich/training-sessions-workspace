import { Alert, Button, Paper, TextInput, Title, VisuallyHidden } from '@mantine/core';
import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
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
  const heading = useRef<HTMLHeadingElement>(null);
  const saving = useRef(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; start?: string }>({});
  const [saveFailed, setSaveFailed] = useState(false);

  useLayoutEffect(() => {
    heading.current?.focus();
  }, []);

  useLayoutEffect(() => {
    if (errors.title) titleInput.current?.focus();
    else if (errors.start) startInput.current?.focus();
  }, [errors]);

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
    if (titleError || !start || startError) return;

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
    <Paper
      component="form"
      id="create-session"
      aria-labelledby="create-session-heading"
      className="session-panel"
      withBorder
      onSubmit={submit}
      noValidate
    >
      <Title order={2} id="create-session-heading" tabIndex={-1} ref={heading} mb="md">
        New session
      </Title>
      <div className="session-fields">
        <TextInput
          id="session-title"
          name="title"
          label="Title"
          size="md"
          ref={titleInput}
          autoComplete="off"
          required
          withAsterisk={false}
          disabled={isSaving}
          error={errors.title}
        />
        <TextInput
          id="session-start"
          name="startsAt"
          type="datetime-local"
          label="Start date and time"
          description="Use your local time."
          inputWrapperOrder={['label', 'input', 'description', 'error']}
          size="md"
          ref={startInput}
          autoComplete="off"
          required
          withAsterisk={false}
          disabled={isSaving}
          error={errors.start}
        />
      </div>
      {saveFailed ? (
        <Alert color="red" mt="md">
          Couldn’t save the session. Try saving again.
        </Alert>
      ) : null}
      <Button className="session-save" type="submit" size="md" mt="md" disabled={isSaving}>
        {isSaving ? 'Saving…' : 'Save session'}
      </Button>
      <VisuallyHidden role="status">
        {isSaving ? 'Saving…' : [errors.title, errors.start].filter(Boolean).join(' ')}
      </VisuallyHidden>
    </Paper>
  );
}
