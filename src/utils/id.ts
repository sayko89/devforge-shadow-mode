let counter = 0;

/** Unique within a session and across restarts, so persisted list keys never collide. */
export const createId = (): string => {
  counter += 1;
  return `${Date.now().toString(36)}-${counter.toString(36)}`;
};
