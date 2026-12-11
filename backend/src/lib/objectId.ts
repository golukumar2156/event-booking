const OBJECT_ID = /^[a-f0-9]{24}$/i;

/** True for a 24-hex-character MongoDB ObjectId; anything else would make the driver throw. */
export const isObjectId = (value: unknown): value is string =>
  typeof value === 'string' && OBJECT_ID.test(value);
