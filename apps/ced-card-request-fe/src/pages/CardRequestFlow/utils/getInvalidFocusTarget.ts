export const getInvalidFocusTarget = (
  stepFields: HTMLElement | null,
): HTMLElement | null => {
  const invalidField = stepFields?.querySelector<HTMLElement>(
    '[aria-invalid="true"]:not([aria-hidden="true"]):not(:disabled):not([aria-disabled="true"])',
  );
  if (!invalidField) return null;

  if (invalidField.getAttribute('role') === 'radiogroup') {
    const titleId = invalidField.getAttribute('aria-labelledby');
    const title = titleId ? document.getElementById(titleId) : null;
    return (
      title ??
      invalidField.querySelector<HTMLInputElement>(
        'input[type="radio"]:not(:disabled)',
      ) ??
      invalidField
    );
  }

  return invalidField;
};
