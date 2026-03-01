import { useEffect, useRef, useState } from "react";
import { ALL_AORS, AOR_MAP } from "../data/aorsData";
import type { AorScope } from "../data/rolesData";

interface AorScopeSelectorProps {
  value: AorScope[];
  onChange: (next: AorScope[]) => void;
}

export function AorScopeSelector({ value, onChange }: AorScopeSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function onPointerDown(e: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  const selectedIds = new Set(value.map((s) => s.aorId));

  function toggleAor(aorId: string) {
    if (selectedIds.has(aorId)) {
      onChange(value.filter((s) => s.aorId !== aorId));
    } else {
      onChange([...value, { aorId, includeChildren: false }]);
    }
  }

  function toggleIncludeChildren(aorId: string, include: boolean) {
    onChange(value.map((s) => (s.aorId === aorId ? { ...s, includeChildren: include } : s)));
  }

  const label =
    value.length === 0
      ? "Select AORs…"
      : value.length === 1
      ? AOR_MAP[value[0].aorId]?.name ?? "1 AOR"
      : `${value.length} AORs selected`;

  // Separate selected AORs that have children (need the include-children option)
  const selectedWithChildren = value.filter((s) => {
    const aor = AOR_MAP[s.aorId];
    return aor?.children && aor.children.length > 0;
  });

  return (
    <div className="aor-scope" ref={containerRef}>
      <div className="aor-scope__row">
        <span className="aor-scope__label">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
            <path d="M6 1C4.067 1 2.5 2.567 2.5 4.5c0 2.625 3.5 6.5 3.5 6.5s3.5-3.875 3.5-6.5C9.5 2.567 7.933 1 6 1z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            <circle cx="6" cy="4.5" r="1.2" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          AOR Scope
        </span>

        {/* Multi-select dropdown trigger */}
        <div className="aor-dropdown">
          <button
            type="button"
            className={`aor-dropdown__trigger ${open ? "aor-dropdown__trigger--open" : ""} ${value.length > 0 ? "aor-dropdown__trigger--has-value" : ""}`}
            onClick={() => setOpen((v) => !v)}
            aria-haspopup="listbox"
            aria-expanded={open}
          >
            <span>{label}</span>
            <svg className="aor-dropdown__caret" width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M3 4.5l3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {open && (
            <div className="aor-dropdown__panel" role="listbox" aria-multiselectable="true">
              {ALL_AORS.map((parent) => (
                <div key={parent.id} className="aor-dropdown__group">
                  {/* Parent AOR row */}
                  <label className="aor-dropdown__option aor-dropdown__option--parent">
                    <input
                      type="checkbox"
                      className="aor-dropdown__checkbox"
                      checked={selectedIds.has(parent.id)}
                      onChange={() => toggleAor(parent.id)}
                    />
                    <span className="aor-dropdown__option-name">{parent.name}</span>
                  </label>

                  {/* Child AOR rows */}
                  {parent.children?.map((child) => (
                    <label key={child.id} className="aor-dropdown__option aor-dropdown__option--child">
                      <input
                        type="checkbox"
                        className="aor-dropdown__checkbox"
                        checked={selectedIds.has(child.id)}
                        onChange={() => toggleAor(child.id)}
                      />
                      <span className="aor-dropdown__option-name">{child.name}</span>
                    </label>
                  ))}
                </div>
              ))}

              {/* Clear all */}
              {value.length > 0 && (
                <div className="aor-dropdown__footer">
                  <button
                    type="button"
                    className="aor-dropdown__clear"
                    onClick={() => { onChange([]); setOpen(false); }}
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Per-AOR include-children checkboxes (only for parent AORs that have children) */}
      {selectedWithChildren.length > 0 && (
        <div className="aor-scope__children-list">
          {selectedWithChildren.map((scope) => {
            const aor = AOR_MAP[scope.aorId];
            return (
              <label key={scope.aorId} className="aor-scope__child-row">
                <input
                  type="checkbox"
                  className="aor-scope__child-checkbox"
                  checked={scope.includeChildren}
                  onChange={(e) => toggleIncludeChildren(scope.aorId, e.target.checked)}
                />
                <span className="aor-scope__child-label">
                  Include child AORs of <strong>{aor?.name}</strong>
                </span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
