import { Temporal } from "temporal-polyfill";

export const MAX_ORGANIZATION_CREATION_INVITATIONS: number = 10;

// TODO: Move to metadata?
export const MIN_EVENT_DURATION: Temporal.Duration = Temporal.Duration.from({ minutes: 15 });
