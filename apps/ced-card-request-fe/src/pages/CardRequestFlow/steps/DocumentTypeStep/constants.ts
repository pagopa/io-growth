import type { RadioListOption } from '../../../../components/RadioList';

export const PROVINCES_OPTIONS: RadioListOption[] = [
  {
    label: 'Sì (Provincia di Trento, Provincia di Bolzano, Valle d’Aosta)',
    value: 'yes',
  },
  { label: 'No', value: 'no' },
];

export const YES_NO_OPTIONS: RadioListOption[] = [
  { label: 'Sì', value: 'yes' },
  { label: 'No', value: 'no' },
];

export const DOCUMENT_TYPE_STEP_COPY = {
  hasDoc: {
    title:
      "Hai un documento che attesta l'invalidità rilasciato in Italia (verbale, sentenza, altro provvedimento)?",
    subtitle:
      'Ci serve per capire se puoi inviare la richiesta senza caricare documenti.',
  },
  province: {
    title: 'Ti è stato rilasciato in una provincia o regione autonoma?',
  },
  judgment: {
    title:
      "L'invalidità ti è stata riconosciuta con una sentenza o altro provvedimento giudiziario?",
  },
  inps: {
    title: "Il verbale in tuo possesso è stato rilasciato dall'INPS?",
  },
} as const;
