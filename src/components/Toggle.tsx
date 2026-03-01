interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
}

export function Toggle({ checked, onChange, disabled = false, label }: ToggleProps) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={[
        "toggle",
        checked ? "toggle--on" : "toggle--off",
        disabled ? "toggle--disabled" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span className="toggle__thumb" />
    </button>
  );
}
