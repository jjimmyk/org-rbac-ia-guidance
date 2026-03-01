export type PermissionCategory =
  | "Organization"
  | "Roles"
  | "Incidents"
  | "SITREP"
  | "Map"
  | "Resources"
  | "Notifications";

export interface Permission {
  id: string;
  label: string;
  description: string;
  category: PermissionCategory;
  /** If true, the user can scope this permission to specific AORs. */
  aorScoped?: boolean;
}

/** One entry per selected AOR for a scoped permission. */
export interface AorScope {
  aorId: string;
  includeChildren: boolean;
}

/**
 * The state of a single permission on a role.
 * - `enabled`: whether the permission is on.
 * - `aors`: present only when the permission is aorScoped and enabled;
 *   empty array means "no AORs selected yet" (effectively no access despite toggle).
 */
export interface PermissionState {
  enabled: boolean;
  aors?: AorScope[];
}

export interface Role {
  id: string;
  name: string;
  description: string;
  color: string;
  memberCount: number;
  permissions: Record<string, PermissionState>;
}

export const ALL_PERMISSIONS: Permission[] = [
  // Organization
  {
    id: "org.edit_name",
    label: "Edit Organization Name",
    description: "Update the name of the organization.",
    category: "Organization",
  },
  {
    id: "org.add_member",
    label: "Add Member to Organization",
    description: "Add a new member to the organization.",
    category: "Organization",
  },
  {
    id: "org.remove_member",
    label: "Remove Member from Organization",
    description: "Remove an existing member from the organization.",
    category: "Organization",
  },
  // Roles
  {
    id: "roles.create",
    label: "Create Role",
    description: "Create a new role within the organization.",
    category: "Roles",
  },
  {
    id: "roles.edit",
    label: "Edit Role",
    description: "Modify the name, description, or permissions of an existing role.",
    category: "Roles",
  },
  {
    id: "roles.delete",
    label: "Delete Role",
    description: "Permanently delete a role from the organization.",
    category: "Roles",
  },
  {
    id: "roles.assign_member",
    label: "Assign Member to Role",
    description: "Assign an organization member to a role.",
    category: "Roles",
  },
  {
    id: "roles.unassign_member",
    label: "Unassign Member from Role",
    description: "Remove an organization member from a role.",
    category: "Roles",
  },
  // Incidents
  {
    id: "incidents.create_workspace",
    label: "Create Incident Workspace",
    description: "Create a new incident workspace for a response operation.",
    category: "Incidents",
  },
  {
    id: "incidents.send_activation",
    label: "Send Activation Request",
    description: "Send an incident activation request to users within a given AOR.",
    category: "Incidents",
    aorScoped: true,
  },
  {
    id: "incidents.archive",
    label: "Archive Incident",
    description: "Archive a completed or inactive incident workspace.",
    category: "Incidents",
  },
  {
    id: "incidents.view_approved_materials",
    label: "View Approved Materials",
    description: "Enter an incident workspace and view only approved materials that are active during the incident's current operational period, for the AORs selected below.",
    category: "Incidents",
    aorScoped: true,
  },
  // SITREP
  {
    id: "sitrep.draft",
    label: "Draft SITREP",
    description: "Author a Situation Report (SITREP) for a given AOR.",
    category: "SITREP",
    aorScoped: true,
  },
  {
    id: "sitrep.approve",
    label: "Approve / Reject SITREP",
    description: "Review and approve or reject a SITREP for a given AOR.",
    category: "SITREP",
    aorScoped: true,
  },
  // Map
  {
    id: "map.draft_layer",
    label: "Draft Map Data Layer",
    description: "Create and configure a new map data layer.",
    category: "Map",
  },
  {
    id: "map.approve_layer",
    label: "Approve / Reject Map Data Layer",
    description: "Review and approve or reject a submitted map data layer.",
    category: "Map",
  },
  // Resources
  {
    id: "resources.edit",
    label: "Edit Resources",
    description: "Edit resources within a given AOR, including adding a resource to the home AOR.",
    category: "Resources",
    aorScoped: true,
  },
  // Notifications
  {
    id: "notifications.draft",
    label: "Draft Notification",
    description: "Compose a notification message for review that can be sent to people within the AORs selected below.",
    category: "Notifications",
    aorScoped: true,
  },
  {
    id: "notifications.approve",
    label: "Approve / Reject Notification",
    description: "Review and approve or reject a notification drafted by a person with their Home AOR as one of the selected AORs.",
    category: "Notifications",
    aorScoped: true,
  },
];

// ── Helpers ────────────────────────────────────────────────────────────────

function allOn(): Record<string, PermissionState> {
  return Object.fromEntries(ALL_PERMISSIONS.map((p) => [p.id, { enabled: true, ...(p.aorScoped ? { aors: [] } : {}) }]));
}

function only(ids: string[]): Record<string, PermissionState> {
  return Object.fromEntries(
    ALL_PERMISSIONS.map((p) => [
      p.id,
      {
        enabled: ids.includes(p.id),
        ...(p.aorScoped ? { aors: [] } : {}),
      },
    ])
  );
}

// ── Default roles ──────────────────────────────────────────────────────────

export const DEFAULT_ROLES: Role[] = [
  {
    id: "system_admin",
    name: "Role Alpha",
    description: "Full access to all incident management capabilities across every AOR.",
    color: "#7c3aed",
    memberCount: 2,
    permissions: allOn(),
  },
  {
    id: "incident_commander",
    name: "Role Bravo",
    description: "Oversees the full incident response lifecycle — activates incidents, approves all work products, and coordinates notifications.",
    color: "#dc2626",
    memberCount: 4,
    permissions: only([
      "incidents.create_workspace",
      "incidents.send_activation",
      "sitrep.draft",
      "sitrep.approve",
      "map.draft_layer",
      "map.approve_layer",
      "resources.edit",
      "notifications.draft",
      "notifications.approve",
    ]),
  },
  {
    id: "operations_chief",
    name: "Role Charlie",
    description: "Manages field resources and coordinates activation within their AOR; approves SITREPs, map layers, and notifications.",
    color: "#2563eb",
    memberCount: 8,
    permissions: only([
      "incidents.send_activation",
      "sitrep.approve",
      "map.approve_layer",
      "resources.edit",
      "notifications.approve",
    ]),
  },
  {
    id: "planning_chief",
    name: "Role Delta",
    description: "Responsible for situational awareness and geospatial data — drafts and approves SITREPs and map data layers.",
    color: "#059669",
    memberCount: 6,
    permissions: only([
      "sitrep.draft",
      "sitrep.approve",
      "map.draft_layer",
      "map.approve_layer",
      "resources.edit",
    ]),
  },
  {
    id: "pio",
    name: "Role Echo",
    description: "Manages public-facing communications — drafts and approves notifications scoped to specific AORs.",
    color: "#d97706",
    memberCount: 5,
    permissions: only([
      "notifications.draft",
      "notifications.approve",
    ]),
  },
];
