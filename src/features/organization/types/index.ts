// ─── Organization Types ───────────────────────────────────────────

export type MemberRole = "customer" | "staff";

export interface OrganizationMembership {
  membershipId: string;
  role: MemberRole;
  organization: Pick<
    Organization,
    "id" | "name" | "address" | "logoUrl" | "contactEmail" | "contactPhone"
  >;
}

export interface Organization {
  id:               string;
  name:             string;
  contactEmail:     string;
  ownerId:          string;
  createdAt:        string;
  updatedAt:        string;
  deletedAt:        string | null;
  address?:         string;
  logoUrl?:         string;
  contactPhone?:    string;
  stripeAccountId?: string;
  /** Scheduled-order slot size in minutes. One of 5 | 10 | 15 | 30. */
  orderSchedulingIntervalMinutes?: number;
  /** Max "platos" (kitchen-prep items) allowed per scheduled slot. */
  maxDishesPerSlot?: number;
  /** Per-weekday opening windows. Null/absent = always open. */
  openingHours?: OpeningHours | null;
  /** IANA timezone name (e.g. "Europe/Madrid") opening hours are interpreted in. */
  timezone?: string;
}

export interface OpeningHoursWindow {
  open:  string; // "HH:mm"
  close: string; // "HH:mm"
}

export type OpeningHours = Partial<
  Record<"mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun", OpeningHoursWindow[]>
>;

