---
id: "ui-and-state"
title: "UI state and accessibility"
description: "Give state a clear owner and make interactions usable by keyboard."
applies_when:
  ["Changing components", "Changing navigation, forms or interactions"]
related: ["optional-values", "testing"]
references:
  [
    "https://react.dev/learn/choosing-the-state-structure",
    "https://www.w3.org/WAI/ARIA/apg/practices/read-me-first/",
  ]
---

# UI state and accessibility

- Keep shareable navigation choices in the URL where appropriate, server results in the existing data-fetching layer, and transient interactions beside the component that owns them.
- Derive display values from existing state where possible. Store a separate value when it has an independent lifetime. For example, a draft search term can differ from the debounced term used for the current request.
- Prefer semantic HTML and native controls. Give interactive controls accessible names, keyboard operation and visible focus. Expose expanded, sorted, disabled and loading states where applicable.
- Associate labels and validation errors with their inputs. Preserve useful focus when a dialog closes, a list item disappears or navigation changes.
- Make pending, empty, error and success states distinguishable. Use an explicit boolean such as `rows.length > 0` in JSX conditional rendering when a bare count could display a stray zero.
- Verify the original interaction in a browser when the change affects focus, navigation history, layout, keyboard handling or timing.
