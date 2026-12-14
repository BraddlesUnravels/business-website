import Ajv2020, { type Schema } from "ajv/dist/2020";
import addFormats from "ajv-formats";
import schema from "../specs/006-server-logging/contracts/log-record.schema.json";

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);

const validate = ajv.compile(schema as Schema);

export const isValidServerLogRecord = (record: unknown): boolean =>
  validate(record);

export const assertValidServerLogRecord = (
  record: unknown,
  source: string,
): void => {
  if (validate(record)) return;

  const details = ajv.errorsText(validate.errors, { separator: "; " });
  throw new Error(
    `${source} is not valid against the log-record schema: ${details}`,
  );
};
