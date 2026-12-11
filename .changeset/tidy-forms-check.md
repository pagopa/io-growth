---
"ced-portal-fe": patch
---

Fix the opportunity creation wizard (IEG-3337): omit empty localized metadata values from the create/update payload, make the discount, reduced fixed price and "other" benefit fields required (asterisk and error state), and reset the selected access points when opening the wizard for a new opportunity. When editing, a free or priority beneficiary benefit no longer marks a caregiver benefit of a different type as "same conditions", so the caregiver's own conditions are kept.
