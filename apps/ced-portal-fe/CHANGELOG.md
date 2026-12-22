# ced-portal-fe

## 0.1.10

### Patch Changes

- 03b00ef: Fix the opportunity creation wizard (IEG-3337): omit empty localized metadata values from the create/update payload, make the discount, reduced fixed price and "other" benefit fields required (asterisk and error state), and reset the selected access points when opening the wizard for a new opportunity. When editing, a free or priority beneficiary benefit no longer marks a caregiver benefit of a different type as "same conditions", so the caregiver's own conditions are kept. Amount fields accept only whole numbers of up to 9 digits, a percentage discount must be between 10 and 100 to continue (for both beneficiary and caregiver), and with "same conditions" checked the caregiver benefit stays in sync with later changes to the beneficiary benefit.

## 0.1.9

### Patch Changes

- 968f5e8: Allow removing access points from the opportunity detail page and send only the access points matching the selected option.

## 0.1.8

### Patch Changes

- 3287d3c: Add an assistance modal to the top bar, with contacts by category and an admin variant for technical support.

## 0.1.7

### Patch Changes

- 76f1048: Show validation errors on confirm click in the create access point page, requiring HTTPS website URLs, and align the contact rows with the access point modals.

## 0.1.6

### Patch Changes

- 6010a65: change categories behaviour

## 0.1.5

### Patch Changes

- 34319d0: Bump `image-size` to 2.0.3 and `react-router-dom` to 6.30.6.

## 0.1.4

### Patch Changes

- 67269d8: Validate assistance email addresses, phone numbers and HTTPS websites before saving access points, with inline errors shared across contact forms.

## 0.1.3

### Patch Changes

- 7b9e58d: Update the ACS callback to accept the assertion token through the Bearer Authorization header and return the one-time session ID as JSON.

## 0.1.2

### Patch Changes

- 7187aee: patches

## 0.1.1

### Patch Changes

- e22f615: init
