# Data Model: Button placement and restyle

This feature introduces no persistent, content-authoring or cross-request
data. Each reused in-scope button type is represented by its own component file;
components provide the shared markup and presentation without taking ownership
of caller-owned destinations, interaction state or control behavior. Existing
component-owned state and control attributes remain unchanged.
