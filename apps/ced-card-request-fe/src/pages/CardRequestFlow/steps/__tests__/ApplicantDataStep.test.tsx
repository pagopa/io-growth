// @vitest-environment jsdom
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV3';
import { configureStore } from '@reduxjs/toolkit';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { it as italian } from 'date-fns/locale';
import { createRef } from 'react';
import { Provider } from 'react-redux';
import { expect, it } from 'vitest';
import {
  requestFormReducer,
  setForm,
} from '../../../../features/request-form/reducer';
import { statusReducer } from '../../../../features/status/reducer';
import type { StepRef } from '../../types';
import { ApplicantDataStep } from '../ApplicantDataStep';

it('requires a confirmed permit expiry only for non-EU applicants', async () => {
  const store = configureStore({
    reducer: { request: requestFormReducer, status: statusReducer },
  });
  store.dispatch(setForm({ nome: 'Ada', cognome: 'Rossi' }));
  const step = createRef<StepRef>();
  render(
    <Provider store={store}>
      <LocalizationProvider
        dateAdapter={AdapterDateFns}
        adapterLocale={italian}
      >
        <ApplicantDataStep ref={step} />
      </LocalizationProvider>
    </Provider>,
  );

  const chooseCitizenship = (name: string) => {
    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name }));
  };
  const validate = async (expected: boolean) => {
    await act(async () => {
      expect(await step.current?.validate()).toBe(expected);
    });
  };
  const waitForClose = () =>
    waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

  chooseCitizenship('Paesi extracomunitari');
  const calendar = within(await screen.findByRole('dialog'));
  expect(
    calendar.getByRole('button', { name: 'Mese successivo' }),
  ).toBeTruthy();
  fireEvent.click(calendar.getByRole('button', { name: 'Annulla' }));
  await waitForClose();
  await validate(false);
  expect(screen.getByText('Campo obbligatorio')).toBeTruthy();

  fireEvent.click(screen.getByLabelText(/Scadenza del permesso di soggiorno/));
  const reopened = within(await screen.findByRole('dialog'));
  fireEvent.click(reopened.getByRole('gridcell', { name: '15' }));
  fireEvent.click(reopened.getByRole('button', { name: 'Conferma' }));
  await waitForClose();
  await validate(true);
  expect(store.getState().request.dataScadenzaPermessoSoggiorno).toMatch(
    /-15T00:00:00\.000Z$/,
  );

  chooseCitizenship('Italiana');
  expect(
    screen.queryByLabelText(/Scadenza del permesso di soggiorno/),
  ).toBeNull();
  await validate(true);
  chooseCitizenship('Paesi extracomunitari');
  expect(await screen.findByRole('dialog')).toBeTruthy();
  await validate(false);
});
