import { MantineProvider } from '@mantine/core';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from './App';
import { createMockTrainingSessionsApi, type TrainingSessionsApi } from './trainingSessionsApi';

function renderApp(api: TrainingSessionsApi) {
  render(
    <MantineProvider env="test">
      <App api={api} />
    </MantineProvider>,
  );
}

describe('App', () => {
  it('shows only scheduled sessions when filtered and restores all sessions', async () => {
    const user = userEvent.setup();
    const api = createMockTrainingSessionsApi({ delayMs: 0 });
    renderApp(api);

    expect(await screen.findByText('Strength training')).toBeVisible();
    expect(screen.getByText('Mobility training')).toBeVisible();
    const filter = screen.getByRole('combobox', { name: 'Status' });

    await user.selectOptions(filter, 'Scheduled');
    expect(screen.getByText('Strength training')).toBeVisible();
    expect(screen.queryByText('Mobility training')).not.toBeInTheDocument();

    await user.selectOptions(filter, 'All');
    expect(screen.getByText('Strength training')).toBeVisible();
    expect(screen.getByText('Mobility training')).toBeVisible();
  });

  it.each([
    { length: 'minimum', invalidTitle: '💪A', validTitle: '💪Ae\u0301' },
    { length: 'maximum', invalidTitle: '💪'.repeat(81), validTitle: `${'💪'.repeat(79)}👩‍🏫` },
  ])(
    'enforces the $length title length for Unicode characters',
    async ({ invalidTitle, validTitle }) => {
      const user = userEvent.setup();
      const api = createMockTrainingSessionsApi({ delayMs: 0 });
      const createSession = vi.spyOn(api, 'createSession');
      renderApp(api);

      await user.click(await screen.findByRole('button', { name: 'New session' }));
      const form = within(screen.getByRole('form', { name: 'New session' }));
      const title = form.getByLabelText('Title');
      const start = form.getByLabelText('Start date and time');
      const save = form.getByRole('button', { name: 'Save session' });
      const future = new Date(Date.now() + 86_400_000);
      const localStart = new Date(future.getTime() - future.getTimezoneOffset() * 60_000)
        .toISOString()
        .slice(0, 16);
      fireEvent.change(start, { target: { value: localStart } });

      fireEvent.change(title, { target: { value: invalidTitle } });
      await user.click(save);
      expect(title).toHaveAccessibleDescription('Enter a title with 3 to 80 characters.');
      expect(title).toHaveValue(invalidTitle);
      expect(createSession).not.toHaveBeenCalled();

      fireEvent.change(title, { target: { value: `  ${validTitle}  ` } });
      await user.click(save);
      expect(await screen.findByText(validTitle)).toBeVisible();
      expect(createSession).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({ title: validTitle }),
      );
    },
  );

  it('recovers from list and save failures and retains the draft for resubmission', async () => {
    const user = userEvent.setup();
    const api = createMockTrainingSessionsApi({
      delayMs: 0,
      failFirstList: true,
      failFirstCreate: true,
    });
    renderApp(api);

    expect(screen.getByText('Loading sessions…')).toBeVisible();
    expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t load the sessions');
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(screen.getByRole('heading', { name: 'Training sessions' })).toHaveFocus();
    expect(await screen.findByText('Strength training')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'New session' }));
    expect(screen.getByRole('heading', { name: 'New session' })).toHaveFocus();
    const form = within(screen.getByRole('form', { name: 'New session' }));
    const title = form.getByLabelText('Title');
    const start = form.getByLabelText('Start date and time');
    const save = form.getByRole('button', { name: 'Save session' });

    await user.click(save);
    expect(title).toHaveFocus();
    expect(title).toHaveAccessibleDescription('Enter a title with 3 to 80 characters.');
    expect(start).toHaveAccessibleDescription(/Enter a valid future start date and time\./);

    const future = new Date(Date.now() + 86_400_000);
    const localStart = new Date(future.getTime() - future.getTimezoneOffset() * 60_000)
      .toISOString()
      .slice(0, 16);
    await user.type(title, '  Balance coaching  ');
    fireEvent.change(start, { target: { value: localStart } });
    await user.click(save);

    expect(await form.findByRole('alert')).toHaveTextContent('Couldn’t save the session');
    expect(title).toHaveValue('  Balance coaching  ');
    expect(start).toHaveValue(localStart);
    expect(screen.queryByText('Balance coaching')).not.toBeInTheDocument();

    await user.click(save);
    expect(await screen.findByText('Balance coaching')).toBeVisible();
    expect(screen.getAllByText('Balance coaching')).toHaveLength(1);
    expect(screen.queryByRole('form', { name: 'New session' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'New session' })).toHaveFocus();
    expect(screen.getByText('Session saved.')).toHaveRole('status');
  });

  it('guards a pending save and reveals the saved session under the latest filter', async () => {
    const user = userEvent.setup();
    let finishSave = () => {};
    const pending = new Promise<void>((resolve) => {
      finishSave = resolve;
    });
    const createSession = vi.fn<TrainingSessionsApi['createSession']>(async (input) => {
      await pending;
      return { ...input, id: 'completed-new', status: 'completed' };
    });
    renderApp({ ...createMockTrainingSessionsApi({ delayMs: 0 }), createSession });

    await user.click(await screen.findByRole('button', { name: 'New session' }));
    const form = screen.getByRole('form', { name: 'New session' });
    const title = within(form).getByLabelText('Title');
    const start = within(form).getByLabelText('Start date and time');
    const future = new Date(Date.now() + 86_400_000);
    const localStart = new Date(future.getTime() - future.getTimezoneOffset() * 60_000)
      .toISOString()
      .slice(0, 16);
    await user.type(title, 'Recovery session');
    fireEvent.change(start, { target: { value: localStart } });
    await user.click(within(form).getByRole('button', { name: 'Save session' }));

    expect(within(form).getByRole('button', { name: 'Saving…' })).toBeDisabled();
    expect(title).toBeDisabled();
    expect(start).toBeDisabled();
    fireEvent.submit(form);
    expect(createSession).toHaveBeenCalledTimes(1);

    const filter = screen.getByRole('combobox', { name: 'Status' });
    await user.selectOptions(filter, 'Scheduled');
    finishSave();
    const announcement = await screen.findByText('Session saved. Showing all sessions.');
    expect(announcement).toHaveRole('status');
    expect(filter).toHaveValue('all');
    const sessions = screen.getByRole('list', { name: 'Sessions' });
    expect(within(sessions).getAllByRole('listitem')[0]).toHaveTextContent('Recovery session');
  });
});
