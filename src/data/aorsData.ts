export interface Aor {
  id: string;
  name: string;
  children?: Aor[];
}

export const ALL_AORS: Aor[] = [
  {
    id: "aor-north",
    name: "Northern AOR",
    children: [
      { id: "aor-north-alpha", name: "Northern District Alpha" },
      { id: "aor-north-bravo", name: "Northern District Bravo" },
      { id: "aor-north-charlie", name: "Northern District Charlie" },
    ],
  },
  {
    id: "aor-south",
    name: "Southern AOR",
    children: [
      { id: "aor-south-alpha", name: "Southern District Alpha" },
      { id: "aor-south-bravo", name: "Southern District Bravo" },
    ],
  },
  {
    id: "aor-east",
    name: "Eastern AOR",
    children: [
      { id: "aor-east-alpha", name: "Eastern District Alpha" },
      { id: "aor-east-bravo", name: "Eastern District Bravo" },
    ],
  },
  {
    id: "aor-west",
    name: "Western AOR",
    children: [
      { id: "aor-west-alpha", name: "Western District Alpha" },
      { id: "aor-west-bravo", name: "Western District Bravo" },
      { id: "aor-west-charlie", name: "Western District Charlie" },
    ],
  },
  {
    id: "aor-central",
    name: "Central AOR",
    children: [
      { id: "aor-central-alpha", name: "Central District Alpha" },
      { id: "aor-central-bravo", name: "Central District Bravo" },
    ],
  },
];

/** Flat map of id → Aor for quick lookups */
export const AOR_MAP: Record<string, Aor> = {};
for (const aor of ALL_AORS) {
  AOR_MAP[aor.id] = aor;
  for (const child of aor.children ?? []) {
    AOR_MAP[child.id] = child;
  }
}
