import { useState } from "react";
import { ALL_PERMISSIONS, DEFAULT_ROLES, type AorScope, type Role } from "../data/rolesData";
import { RoleRow } from "../components/RoleRow";

const ROLE_COLORS = [
  "#7c3aed", "#dc2626", "#2563eb", "#059669", "#d97706",
  "#db2777", "#0891b2", "#65a30d", "#ea580c", "#6366f1",
];

function buildEmptyPermissions(): Role["permissions"] {
  return Object.fromEntries(
    ALL_PERMISSIONS.map((p) => [p.id, { enabled: false, ...(p.aorScoped ? { aors: [] } : {}) }])
  );
}

export function RolesPage() {
  const [roles, setRoles] = useState<Role[]>(DEFAULT_ROLES);

  function handleTogglePermission(roleId: string, permissionId: string, value: boolean) {
    setRoles((prev) =>
      prev.map((role) => {
        if (role.id !== roleId) return role;
        const existing = role.permissions[permissionId];
        return {
          ...role,
          permissions: {
            ...role.permissions,
            [permissionId]: { ...existing, enabled: value },
          },
        };
      })
    );
  }

  function handleUpdateAors(roleId: string, permissionId: string, aors: AorScope[]) {
    setRoles((prev) =>
      prev.map((role) => {
        if (role.id !== roleId) return role;
        const existing = role.permissions[permissionId];
        return {
          ...role,
          permissions: {
            ...role.permissions,
            [permissionId]: { ...existing, aors },
          },
        };
      })
    );
  }

  function handleAddRole() {
    const index = roles.length;
    const letter = String.fromCharCode(65 + index); // A, B, C…
    const newRole: Role = {
      id: `role-${Date.now()}`,
      name: `New Role ${letter}`,
      description: "No description yet.",
      color: ROLE_COLORS[index % ROLE_COLORS.length],
      memberCount: 0,
      permissions: buildEmptyPermissions(),
    };
    setRoles((prev) => [...prev, newRole]);
  }

  return (
    <div className="page">
      <div className="page__container">
        {/* Page header */}
        <div className="page__header">
          <div>
            <h1 className="page__title">Roles &amp; Permissions</h1>
            <p className="page__subtitle">
              Manage what each role can access and do within your organization.
            </p>
          </div>
          <button className="btn-add-role" onClick={handleAddRole}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Add Role
          </button>
        </div>

        {/* Roles list */}
        <div className="roles-list">
          {roles.map((role) => (
            <RoleRow
              key={role.id}
              role={role}
              onTogglePermission={handleTogglePermission}
              onUpdateAors={handleUpdateAors}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
