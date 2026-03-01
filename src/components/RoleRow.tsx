import { useState } from "react";
import { Toggle } from "./Toggle";
import { AorScopeSelector } from "./AorScopeSelector";
import {
  ALL_PERMISSIONS,
  type AorScope,
  type Permission,
  type PermissionCategory,
  type PermissionState,
  type Role,
} from "../data/rolesData";

const CATEGORY_ICONS: Record<PermissionCategory, string> = {
  Organization: "🏢",
  Roles: "🎭",
  Incidents: "🚨",
  SITREP: "📋",
  Map: "🗺️",
  Resources: "🏗️",
  Notifications: "🔔",
};

interface RoleRowProps {
  role: Role;
  onTogglePermission: (roleId: string, permissionId: string, value: boolean) => void;
  onUpdateAors: (roleId: string, permissionId: string, aors: AorScope[]) => void;
}

function groupByCategory(permissions: Permission[]) {
  return permissions.reduce<Record<string, Permission[]>>((acc, p) => {
    (acc[p.category] ??= []).push(p);
    return acc;
  }, {});
}

export function RoleRow({ role, onTogglePermission, onUpdateAors }: RoleRowProps) {
  const [expanded, setExpanded] = useState(false);

  const totalPermissions = ALL_PERMISSIONS.length;
  const enabledCount = ALL_PERMISSIONS.filter((p) => role.permissions[p.id]?.enabled).length;

  const grouped = groupByCategory(ALL_PERMISSIONS);
  const categories = Object.keys(grouped) as PermissionCategory[];

  return (
    <div className={`role-row ${expanded ? "role-row--expanded" : ""}`}>
      {/* Header */}
      <button
        className="role-row__header"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        <div className="role-row__header-left">
          <span
            className="role-row__badge"
            style={{ backgroundColor: role.color + "1a", color: role.color, borderColor: role.color + "40" }}
          >
            {role.name}
          </span>
          <span className="role-row__description">{role.description}</span>
        </div>
        <div className="role-row__header-right">
          <span className="role-row__member-count">{role.memberCount} member{role.memberCount !== 1 ? "s" : ""}</span>
          <span className="role-row__perm-count">
            <span style={{ color: role.color, fontWeight: 600 }}>{enabledCount}</span>
            <span className="role-row__perm-count-total">/{totalPermissions} permissions</span>
          </span>
          <span className={`role-row__chevron ${expanded ? "role-row__chevron--up" : ""}`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>
      </button>

      {/* Permissions Panel */}
      {expanded && (
        <div className="role-row__panel">
          {categories.map((category) => {
            const perms = grouped[category];
            const catEnabled = perms.filter((p) => role.permissions[p.id]?.enabled).length;
            return (
              <div key={category} className="perm-category">
                <div className="perm-category__header">
                  <span className="perm-category__icon">{CATEGORY_ICONS[category]}</span>
                  <span className="perm-category__name">{category}</span>
                  <span className="perm-category__count">{catEnabled}/{perms.length}</span>
                </div>
                <div className="perm-category__list">
                  {perms.map((perm) => {
                    const state: PermissionState = role.permissions[perm.id] ?? { enabled: false };
                    const isEnabled = state.enabled;
                    const showAorSelector = perm.aorScoped && isEnabled;

                    return (
                      <div
                        key={perm.id}
                        className={`perm-item ${perm.aorScoped && isEnabled ? "perm-item--scoped" : ""}`}
                      >
                        <div className="perm-item__main">
                          <div className="perm-item__info">
                            <span className="perm-item__label">
                              {perm.label}
                              {perm.aorScoped && (
                                <span className="perm-item__aor-badge">AOR</span>
                              )}
                            </span>
                            <span className="perm-item__description">{perm.description}</span>
                          </div>
                          <Toggle
                            checked={isEnabled}
                            onChange={(val) => onTogglePermission(role.id, perm.id, val)}
                            label={`${perm.label} for ${role.name}`}
                          />
                        </div>

                        {showAorSelector && (
                          <AorScopeSelector
                            value={state.aors ?? []}
                            onChange={(aors) => onUpdateAors(role.id, perm.id, aors)}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
