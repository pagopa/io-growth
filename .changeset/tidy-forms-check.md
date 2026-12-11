---
"ced-portal-fe": patch
---

Fix the opportunity creation wizard (IEG-3337): omit empty localized metadata values from the create/update payload, make the discount, reduced fixed price and "other" benefit fields required (asterisk and error state), and reset the selected access points when opening the wizard for a new opportunity. When editing, a free or priority beneficiary benefit no longer marks a caregiver benefit of a different type as "same conditions", so the caregiver's own conditions are kept. Amount fields accept only whole numbers of up to 9 digits, a percentage discount must be between 10 and 100 to continue (for both beneficiary and caregiver), and with "same conditions" checked the caregiver benefit stays in sync with later changes to the beneficiary benefit.
