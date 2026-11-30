---
"ced-browser-fe": patch
---

Load the opportunities list with infinite scroll and add the missing Mixpanel events: `CED_OPPORTUNITY_LIST_SCROLL` on next page loading, `CED_OPPORTUNITY_SELECTED` from the home and `CED_ORGANIZATION_CONTACT` from the entity detail. `CED_OPPORTUNITY_SELECTED` from the access point detail now includes `location_name`.
