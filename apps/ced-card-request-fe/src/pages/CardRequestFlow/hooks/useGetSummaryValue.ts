import { selectRequestForm } from '../../../features/request-form/selectors';
import { selectStatusUser } from '../../../features/status/selectors';
import { useAppSelector } from '../../../hooks';
import { selectConfirmationForm } from '../../../features/confirmation/reducer';
import { NON_EU_CITIZENSHIP, permitPartsFromIso } from './permitExpiration';

const Cittadinanza = [
  'Italiana',
  null,
  'Paesi comunitari',
  'Paesi extracomunitari',
] as const;

const getKeysByDocType = (docType: number | null | undefined) => {
  switch (docType) {
    case 1:
      return [{ key: 'nomeFile', label: 'Nome del file' }];
    case 2:
      return [
        { key: 'siglaProvinciaTribunale', label: 'Provincia' },
        { key: 'descrizioneComuneTribunale', label: 'Comune' },
        { key: 'dataSentenza', label: 'Data di rilascio' },
      ];
    case 3:
      return [{ key: 'nomeFile', label: 'Nome del file' }];
    default:
      return [];
  }
};

const formatPermitExpiry = (iso: string | null | undefined) => {
  const { day, month, year } = permitPartsFromIso(iso);
  return year
    ? `${day.padStart(2, '0')}/${month.padStart(2, '0')}/${year}`
    : '';
};

export const useGetSummaryValue = () => {
  const {
    capRec,
    cognome,
    descrizioneComuneRec,
    idCittadinanza,
    indirizzoRec,
    nome,
    siglaProvinciaRec,
    civicoRec,
    datiAggiuntiviRec,
    pressoDenominazione,
    dataScadenzaPermessoSoggiorno,
  } = useAppSelector(selectRequestForm);

  const user = useAppSelector(selectStatusUser);
  const confirmationForm = useAppSelector(selectConfirmationForm);

  const confirmationData = getKeysByDocType(
    confirmationForm.tipologiaUlterioreDocumentazione,
  ).map(({ key, label }) => ({
    label,
    value: confirmationForm[key as keyof typeof confirmationForm] ?? '',
  }));

  const personalData = [
    { label: 'Nome', value: nome },
    { label: 'Cognome', value: cognome },
    { label: 'Codice Fiscale', value: user?.fiscalCode ?? '' },
    { label: 'Cittadinanza', value: Cittadinanza[idCittadinanza] ?? '' },
    ...(Number(idCittadinanza) === NON_EU_CITIZENSHIP
      ? [
          {
            label: 'Scadenza permesso di soggiorno',
            value: formatPermitExpiry(dataScadenzaPermessoSoggiorno),
          },
        ]
      : []),
  ];

  const addressData = [
    { label: 'Indirizzo', value: indirizzoRec },
    { label: 'Civico', value: civicoRec ?? '' },
    { label: 'CAP', value: capRec },
    { label: 'Comune', value: descrizioneComuneRec },
    { label: 'Provincia', value: siglaProvinciaRec },
    {
      label: 'Nome sul citofono',
      value: pressoDenominazione?.trim() || `${nome} ${cognome}`,
    },
    { label: 'Altri dettagli', value: datiAggiuntiviRec ?? '' },
  ];

  return { addressData, personalData, confirmationData };
};
