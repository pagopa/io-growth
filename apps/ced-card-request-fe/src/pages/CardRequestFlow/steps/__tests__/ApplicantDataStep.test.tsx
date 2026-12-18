// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { act, fireEvent, render, screen } from '@testing-library/react';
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
  store.dispatch(
    setForm({
      nome: 'Ada',
      cognome: 'Rossi',
      idCittadinanza: 3,
      dataScadenzaPermessoSoggiorno: null,
    }),
  );
  const step = createRef<StepRef>();
  render(
    <Provider store={store}>
      <ApplicantDataStep ref={step} />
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
  expect(screen.getByLabelText(/Giorno/)).toBeTruthy();
  expect(store.getState().request.idCittadinanza).toBe(3);
  expect(screen.getByLabelText(/Mese/)).toBeTruthy();
  expect(screen.getByLabelText(/Anno/)).toBeTruthy();
  await validate(false);
  expect(screen.getAllByText('Campo obbligatorio')).toHaveLength(3);

  fireEvent.change(screen.getByLabelText(/Giorno/), {
    target: { value: '31' },
  });
  fireEvent.change(screen.getByLabelText(/Mese/), {
    target: { value: '01' },
  });
  fireEvent.change(screen.getByLabelText(/Anno/), {
    target: { value: '2029' },
  });
  await validate(true);
  expect(store.getState().request.dataScadenzaPermessoSoggiorno).toMatch(
    /^2029-01-31T00:00:00\.000Z$/,
  );

  chooseCitizenship('Italiana');
  expect(screen.queryByLabelText(/Giorno/)).toBeNull();
  expect(store.getState().request.dataScadenzaPermessoSoggiorno).toBeNull();
  await validate(true);
  chooseCitizenship('Paese non UE');
  await validate(false);
  expect(store.getState().request.dataScadenzaPermessoSoggiorno).toBeNull();
});
