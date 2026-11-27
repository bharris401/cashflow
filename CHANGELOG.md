# Changelog

Versions use `major.minor.patch`. During `0.x` development, minor versions introduce features and patch versions contain fixes and small refinements. The visible site version comes directly from `package.json`.

## 0.3.4

- Made ledger actions and recurring schedule edit actions compact ghost icon buttons with accessible labels and tooltips.

## 0.3.3

- Replaced the multi-transaction Details button with an accessible rotating chevron collapse toggle.

## 0.3.2

- Used the Cashflow icon for browser and Apple touch icons.
- Removed the default favicon and unused starter SVG assets.

## 0.3.1

- Added DaisyUI forecast loading skeletons for route loading.
- Added pending spinners and disabled duplicate submissions for entry saves, deletes, recurring schedule saves, and logout.
- Kept existing forecast data visible during mutations and added inline row error feedback.

## 0.3.0

- Removed the separate opening-balance row and excess space from hidden ledger forms.
- Converted legacy saved balances into normal editable opening-balance transactions once, preserving totals.
- Added a recurring-entry manager for editing full schedules, amounts, types, and due dates.
- Added save progress and error feedback to entry forms.

## 0.2.3

- Reserved a sticky header for the entry modal close button so it remains reachable above the form.
- Calculated balances forward from the start of tracked history so entries affect their date and future days, without changing earlier days.

## 0.2.2

- Extended DaisyUI styling to cards, stats, fieldsets, tables, badges, alerts, and the page header and footer.
- Replaced the color mode dropdown with a remembered sun/moon switch.
- Adopted a native modal dialog for the entry form with focus management and Escape support.

## 0.2.1

- Adopted DaisyUI for consistent buttons, inputs, selects, and grouped controls.
- Reorganized forecast controls for mobile and desktop while preserving both color modes.

## 0.2.0

- Added monthly calendar and daily table views.
- Added day mode with a remembered color mode selector.
- Added rolling date navigation using the mouse wheel, keyboard, and buttons.
- Positioned today after four past days in the default table range.
- Muted past dates and grouped days with multiple transactions into expandable details.
- Added a Today button to restore the default date range.
- Added a visible application version and GHCR publishing workflow.
