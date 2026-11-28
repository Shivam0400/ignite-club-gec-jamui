export const ROLES = [
  "SUPER_ADMIN",
  "ADMIN",
  "FACULTY_COORDINATOR",
  "TEAM_LEADER",
  "MEMBER",
  "GUEST",
] as const;

export type RoleName = (typeof ROLES)[number];

export const ROLE_RANK: Record<RoleName, number> = {
  SUPER_ADMIN: 100,
  ADMIN: 80,
  FACULTY_COORDINATOR: 70,
  TEAM_LEADER: 50,
  MEMBER: 20,
  GUEST: 0,
};

export const PERMISSION_DEFINITIONS = [
  { key: "cms.view", module: "cms", description: "View CMS drafts and website settings" },
  { key: "cms.edit", module: "cms", description: "Edit website pages, banners, and sections" },
  { key: "cms.publish", module: "cms", description: "Publish or unpublish website content" },
  { key: "events.manage", module: "events", description: "Create, edit, publish, and delete events" },
  { key: "registrations.manage", module: "events", description: "View, approve, reject, and export event registrations" },
  { key: "projects.review", module: "projects", description: "Review, approve, feature, and moderate projects" },
  { key: "learning.manage", module: "learning", description: "Manage learning hub resources and categories" },
  { key: "team.manage", module: "team", description: "Manage club teams and member directory" },
  { key: "gallery.manage", module: "gallery", description: "Manage gallery albums and images" },
  { key: "announcements.manage", module: "announcements", description: "Create and publish club announcements" },
  { key: "messages.manage", module: "messages", description: "View, archive, and delete contact messages" },
  { key: "members.manage", module: "members", description: "Manage club member accounts and approvals" },
  { key: "leaderboard.manage", module: "leaderboard", description: "Award points and configure leaderboard rules" },
  { key: "analytics.view", module: "analytics", description: "View platform analytics and engagement metrics" },
  { key: "audit.view", module: "security", description: "Inspect security and administrative audit logs" },
  { key: "roles.manage", module: "security", description: "Manage roles and permission assignments" },
  { key: "admins.manage", module: "security", description: "Invite, promote, demote, and revoke administrators" },
  { key: "settings.manage", module: "security", description: "Modify critical system and global settings" },
] as const;

export const DEFAULT_ROLE_PERMISSIONS: Record<RoleName, string[]> = {
  SUPER_ADMIN: PERMISSION_DEFINITIONS.map((p) => p.key),
  ADMIN: [
    "cms.view",
    "cms.edit",
    "cms.publish",
    "events.manage",
    "registrations.manage",
    "projects.review",
    "learning.manage",
    "team.manage",
    "gallery.manage",
    "announcements.manage",
    "messages.manage",
    "members.manage",
    "leaderboard.manage",
    "analytics.view",
  ],
  FACULTY_COORDINATOR: [
    "cms.view",
    "events.manage",
    "registrations.manage",
    "projects.review",
    "announcements.manage",
    "analytics.view",
  ],
  TEAM_LEADER: [
    "events.manage",
    "registrations.manage",
    "learning.manage",
    "team.manage",
    "gallery.manage",
    "announcements.manage",
  ],
  MEMBER: [],
  GUEST: [],
};

export function isAdminPortalRole(role: string): boolean {
  return ["SUPER_ADMIN", "ADMIN", "FACULTY_COORDINATOR", "TEAM_LEADER"].includes(role);
}

export function hasRoleAtLeast(userRole: string, minRole: RoleName): boolean {
  const rank = ROLE_RANK[userRole as RoleName] ?? 0;
  return rank >= ROLE_RANK[minRole];
}
