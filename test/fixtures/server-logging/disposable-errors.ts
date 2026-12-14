export const disposableUnexpectedError = () =>
  new Error("DISPOSABLE_SECRET_CANARY");

export const disposableServerError = () => ({
  status: 503,
  data: { message: "Intentional fixture" },
});
