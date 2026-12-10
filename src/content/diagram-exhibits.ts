import type {
  DiagramItem,
  DiagramLayout,
  Exhibit,
  PaintStyle,
} from "~/components/ui/diagram-exhibit/model";
import { content } from "./catalog";

const arrow = (id: string, fill: string) => ({
  viewBox: [0, 0, 10, 10] as [number, number, number, number],
  ref: [8, 5] as [number, number],
  dimensions: [6, 6] as [number, number],
  orient: "auto" as const,
  units: "strokeWidth" as const,
  points: [
    [0, 0],
    [10, 5],
    [0, 10],
  ] as [[number, number], [number, number], [number, number]],
  style: { fill, fillOpacity: 1 },
});

/* Compact layouts: the same words, stacked on a 300-wide canvas, shown while
 * the canvas region is narrower than 25rem so labels stay legible on phones. */
const mono = { family: "monospace", size: 13 } as const;
const bold = { family: "Arial,sans-serif", weight: "bold" } as const;

type Step = {
  id: string;
  top: number;
  height: number;
  label: string;
  title: string;
  titleSize?: number;
  box: PaintStyle;
  labelTone: string;
  dot?: boolean;
};

/** A full-width step box with its mono label and bold title. */
const step = (s: Step): DiagramItem[] => [
  {
    id: s.id,
    kind: "rect",
    geometry: { x: 22, y: s.top, width: 256, height: s.height, radius: 7 },
    style: s.box,
  },
  ...(s.dot
    ? [
        {
          id: `${s.id}-dot`,
          kind: "circle" as const,
          geometry: { cx: 40, cy: s.top + 19, r: 4 },
          style: { fill: "brand-bright" },
        },
      ]
    : []),
  {
    id: `${s.id}-label`,
    kind: "text",
    geometry: { x: s.dot ? 54 : 36, y: s.top + 21, text: s.label, ...mono },
    style: { text: s.labelTone },
  },
  {
    id: `${s.id}-title`,
    kind: "text",
    geometry: {
      x: 36,
      y: s.top + 45,
      text: s.title,
      size: s.titleSize ?? 17,
      ...bold,
    },
    style: { text: "ink" },
  },
];

/** A vertical arrow between two stacked boxes at the canvas centre line. */
const down = (
  id: string,
  from: number,
  to: number,
  tone = "brand-bright",
  width = 1.5,
): DiagramItem => ({
  id,
  points: [
    [150, from],
    [150, to],
  ],
  style: { stroke: tone, width },
  arrow: arrow(`${id}-compact`, tone),
});

const step3 = {
  box: { fill: "surface-feature-start", stroke: "line-action" },
  labelTone: "brand-bright",
};
const highlighted = {
  box: { fill: "line-header", stroke: "brand-bright", strokeOpacity: 0.7 },
  labelTone: "brand",
};
const internal = {
  box: { fill: "surface-card-hover", stroke: "ink-muted", strokeOpacity: 0.6 },
  labelTone: "ink-muted",
};
const customer = {
  box: { fill: "line-header", stroke: "brand-bright", strokeOpacity: 0.6 },
  labelTone: "ink-soft",
  dot: true,
};

const architectureCompact: DiagramLayout = {
  canvas: { x: 0, y: 0, width: 300, height: 440 },
  items: [
    {
      id: "arch-annotation-customer",
      kind: "text",
      geometry: {
        x: 18,
        y: 20,
        text: "CUSTOMER-FACING",
        ...mono,
        letterSpacing: 0.8,
      },
      style: { text: "brand-bright" },
    },
    {
      id: "arch-boundary-customer",
      kind: "rect",
      geometry: { x: 10, y: 30, width: 280, height: 176, radius: 10 },
      style: {
        fill: "surface-chip",
        stroke: "ink-muted",
        strokeOpacity: 0.6,
        dash: [4, 4],
      },
    },
    ...step({
      id: "arch-portal",
      top: 44,
      height: 62,
      label: "01 / INTERFACE",
      title: "Customer finance portal",
      ...customer,
    }),
    ...step({
      id: "arch-api",
      top: 132,
      height: 60,
      label: "02 / API",
      title: "TypeScript API",
      titleSize: 20,
      ...customer,
    }),
    {
      id: "arch-annotation-internal",
      kind: "text",
      geometry: {
        x: 18,
        y: 244,
        text: "INTERNAL",
        ...mono,
        letterSpacing: 0.8,
      },
      style: { text: "ink-muted" },
    },
    {
      id: "arch-boundary-internal",
      kind: "rect",
      geometry: { x: 10, y: 252, width: 280, height: 178, radius: 10 },
      style: { fill: "surface-feature-end", stroke: "line-action" },
    },
    ...step({
      id: "arch-sql",
      top: 268,
      height: 60,
      label: "03 / DATA",
      title: "SQL Server",
      titleSize: 19,
      ...internal,
    }),
    ...step({
      id: "arch-legacy",
      top: 354,
      height: 60,
      label: "EXISTING APP",
      title: "Legacy system",
      ...internal,
    }),
    down("arch-connection-portal-api", 106, 125, "brand-bright", 2),
    down("arch-connection-api-sql", 192, 261, "brand-bright", 2),
    down("arch-connection-legacy-sql", 354, 336, "ink-muted", 2),
    {
      id: "arch-shared-data",
      kind: "text",
      geometry: { x: 160, y: 232, text: "SHARED DATA", ...mono },
      style: { text: "ink-muted" },
    },
  ],
};

const migrationCompact: DiagramLayout = {
  canvas: { x: 0, y: 0, width: 300, height: 384 },
  items: [
    {
      id: "migration-heading",
      kind: "text",
      geometry: { x: 10, y: 20, text: "STAGED ACCOUNT MIGRATION", ...mono },
      style: { text: "brand-bright" },
    },
    ...step({
      id: "migration-account",
      top: 34,
      height: 58,
      label: "01 / ACCOUNT",
      title: "Pre-created account",
      ...step3,
    }),
    ...step({
      id: "migration-signin",
      top: 112,
      height: 58,
      label: "02 / SIGN-IN",
      title: "Existing password",
      ...step3,
    }),
    ...step({
      id: "migration-verification",
      top: 190,
      height: 58,
      label: "03 / VERIFICATION",
      title: "Verify SHA-1 hash",
      ...step3,
    }),
    ...step({
      id: "migration-upgrade",
      top: 268,
      height: 58,
      label: "04 / UPGRADE",
      title: "Store Argon2 hash",
      ...highlighted,
    }),
    down("migration-connection-account", 92, 105),
    down("migration-connection-signin", 170, 183),
    down("migration-connection-upgrade", 248, 261),
    {
      id: "migration-footer",
      kind: "text",
      geometry: {
        x: 150,
        y: 352,
        text: "CLEAR LEGACY HASH",
        ...mono,
        anchor: "middle",
      },
      style: { text: "brand" },
    },
    {
      id: "migration-footer-2",
      kind: "text",
      geometry: {
        x: 150,
        y: 370,
        text: "AFTER VERIFICATION",
        ...mono,
        anchor: "middle",
      },
      style: { text: "brand" },
    },
  ],
};

const securityCompact: DiagramLayout = {
  canvas: { x: 0, y: 0, width: 300, height: 330 },
  items: [
    {
      id: "security-heading",
      kind: "text",
      geometry: { x: 10, y: 20, text: "STEP-UP AUTHENTICATION", ...mono },
      style: { text: "brand-bright" },
    },
    ...step({
      id: "security-client-request",
      top: 34,
      height: 56,
      label: "01 / CLIENT",
      title: "Protected action",
      ...step3,
    }),
    ...step({
      id: "security-challenge",
      top: 110,
      height: 56,
      label: "02 / CHALLENGE",
      title: "6-digit verification",
      ...step3,
    }),
    ...step({
      id: "security-server",
      top: 186,
      height: 56,
      label: "03 / SERVER",
      title: "Check session approval",
      ...highlighted,
    }),
    {
      id: "security-window",
      kind: "text",
      geometry: {
        x: 264,
        y: 207,
        text: "5-MIN WINDOW",
        ...mono,
        anchor: "end",
      },
      style: { text: "brand" },
    },
    ...step({
      id: "security-client-resume",
      top: 262,
      height: 56,
      label: "04 / CLIENT",
      title: "Resume action",
      ...step3,
    }),
    down("security-connection-request", 90, 103),
    down("security-connection-challenge", 166, 179),
    down("security-connection-server", 242, 255),
  ],
};

export const diagramExhibit: Exhibit = {
  heading: "Inside the work",
  counter: "Engineering evidence / 01–03",
  diagrams: [
    {
      id: "architecture",
      tabLabel: "Architecture",
      title: "Customer finance portal architecture",
      description:
        "The customer finance portal connects through a TypeScript API to SQL Server, which also serves the existing internal lease management system.",
      canvas: {
        x: 0,
        y: 0,
        width: 500,
        height: 336,
      },
      items: [
        {
          id: "arch-annotation-customer",
          kind: "text",
          geometry: {
            x: 22,
            y: 19,
            text: "CUSTOMER-FACING",
            family: "monospace",
            size: 12.5,
            letterSpacing: 0.8,
          },
          style: { text: "brand-bright" },
        },
        {
          id: "arch-annotation-internal",
          kind: "text",
          geometry: {
            x: 321,
            y: 19,
            text: "INTERNAL",
            family: "monospace",
            size: 12.5,
            letterSpacing: 0.8,
          },
          style: { text: "ink-muted" },
        },
        {
          id: "arch-boundary-customer",
          kind: "rect",
          geometry: { x: 14, y: 32, width: 279, height: 185, radius: 10 },
          style: {
            fill: "surface-chip",
            stroke: "ink-muted",
            strokeOpacity: 0.6,
            dash: [4, 4],
          },
        },
        {
          id: "arch-boundary-internal",
          kind: "rect",
          geometry: { x: 307, y: 32, width: 180, height: 291, radius: 10 },
          style: { fill: "surface-feature-end", stroke: "line-action" },
        },
        {
          id: "arch-portal",
          kind: "rect",
          geometry: { x: 30, y: 49, width: 247, height: 63, radius: 7 },
          style: {
            fill: "line-header",
            stroke: "brand-bright",
            strokeOpacity: 0.6,
          },
        },
        {
          id: "arch-portal-dot",
          kind: "circle",
          geometry: { cx: 49, cy: 69, r: 4 },
          style: { fill: "brand-bright" },
        },
        {
          id: "arch-portal-label",
          kind: "text",
          geometry: {
            x: 63,
            y: 73,
            text: "01 / INTERFACE",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "ink-soft" },
        },
        {
          id: "arch-portal-title",
          kind: "text",
          geometry: {
            x: 46,
            y: 95,
            text: "Customer finance portal",
            family: "Arial,sans-serif",
            size: 17,
            weight: "bold",
          },
          style: { text: "ink" },
        },
        {
          id: "arch-api",
          kind: "rect",
          geometry: { x: 30, y: 143, width: 247, height: 58, radius: 7 },
          style: {
            fill: "line-header",
            stroke: "brand-bright",
            strokeOpacity: 0.6,
          },
        },
        {
          id: "arch-api-dot",
          kind: "circle",
          geometry: { cx: 49, cy: 162, r: 4 },
          style: { fill: "brand-bright" },
        },
        {
          id: "arch-api-label",
          kind: "text",
          geometry: {
            x: 63,
            y: 166,
            text: "02 / API",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "ink-soft" },
        },
        {
          id: "arch-api-title",
          kind: "text",
          geometry: {
            x: 46,
            y: 187,
            text: "TypeScript API",
            family: "Arial,sans-serif",
            size: 20,
            weight: "bold",
          },
          style: { text: "ink" },
        },
        {
          id: "arch-legacy",
          kind: "rect",
          geometry: { x: 323, y: 49, width: 148, height: 63, radius: 7 },
          style: {
            fill: "surface-card-hover",
            stroke: "ink-muted",
            strokeOpacity: 0.6,
          },
        },
        {
          id: "arch-legacy-label",
          kind: "text",
          geometry: {
            x: 338,
            y: 71,
            text: "EXISTING APP",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "ink-muted" },
        },
        {
          id: "arch-legacy-title",
          kind: "text",
          geometry: {
            x: 338,
            y: 95,
            text: "Legacy system",
            family: "Arial,sans-serif",
            size: 17,
            weight: "bold",
          },
          style: { text: "ink" },
        },
        {
          id: "arch-sql",
          kind: "rect",
          geometry: { x: 323, y: 244, width: 148, height: 61, radius: 7 },
          style: {
            fill: "surface-card-hover",
            stroke: "ink-muted",
            strokeOpacity: 0.6,
          },
        },
        {
          id: "arch-sql-label",
          kind: "text",
          geometry: {
            x: 338,
            y: 265,
            text: "03 / DATA",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "ink-muted" },
        },
        {
          id: "arch-sql-title",
          kind: "text",
          geometry: {
            x: 338,
            y: 289,
            text: "SQL Server",
            family: "Arial,sans-serif",
            size: 19,
            weight: "bold",
          },
          style: { text: "ink" },
        },
        {
          id: "arch-connection-portal-api",
          points: [
            [154, 112],
            [154, 136],
          ],
          from: "arch-portal",
          to: "arch-api",
          style: { stroke: "brand-bright", width: 2 },
          arrow: arrow("arch-primary", "brand-bright"),
        },
        {
          id: "arch-connection-api-sql",
          points: [
            [154, 201],
            [154, 274],
            [314, 274],
          ],
          from: "arch-api",
          to: "arch-sql",
          style: { stroke: "brand-bright", width: 2 },
          arrow: arrow("arch-primary", "brand-bright"),
        },
        {
          id: "arch-connection-legacy-sql",
          points: [
            [397, 112],
            [397, 235],
          ],
          from: "arch-legacy",
          to: "arch-sql",
          style: { stroke: "ink-muted", width: 2 },
          arrow: arrow("arch-secondary", "ink-muted"),
        },
        {
          id: "arch-shared-data",
          kind: "text",
          geometry: {
            x: 175,
            y: 265,
            text: "SHARED DATA",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "ink-muted" },
        },
      ],
      compact: architectureCompact,
      note: {
        text: "Customer portal modernisation. A new public interface connects to existing lease data while the legacy system remains in internal use.",
        emphasis: ["Customer portal modernisation."],
      },
      footerLabel: "Simplified architecture",
      link: { label: "Explore the case study", href: content.autodash.path },
    },
    {
      id: "migration",
      tabLabel: "Migration",
      title: "Staged account migration",
      description:
        "Eligible accounts are created in advance; the first successful sign-in verifies the legacy SHA-1 password before storing Argon2 and clearing the old hash.",
      canvas: {
        x: 0,
        y: 0,
        width: 500,
        height: 336,
      },
      items: [
        {
          id: "migration-heading",
          kind: "text",
          geometry: {
            x: 20,
            y: 20,
            text: "STAGED ACCOUNT MIGRATION",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "brand-bright" },
        },
        {
          id: "migration-footer",
          kind: "text",
          geometry: {
            x: 250,
            y: 320,
            text: "CLEAR LEGACY HASH AFTER VERIFICATION",
            family: "monospace",
            size: 12.5,
            anchor: "middle",
          },
          style: { text: "brand" },
        },
        {
          id: "migration-account",
          kind: "rect",
          geometry: { x: 20, y: 42, width: 220, height: 60, radius: 7 },
          style: { fill: "surface-feature-start", stroke: "line-action" },
        },
        {
          id: "migration-account-label",
          kind: "text",
          geometry: {
            x: 33,
            y: 60,
            text: "01 / ACCOUNT",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "brand-bright" },
        },
        {
          id: "migration-account-title",
          kind: "text",
          geometry: {
            x: 33,
            y: 82,
            text: "Pre-created account",
            family: "Arial,sans-serif",
            size: 17,
            weight: "bold",
          },
          style: { text: "ink" },
        },
        {
          id: "migration-signin",
          kind: "rect",
          geometry: { x: 260, y: 42, width: 220, height: 60, radius: 7 },
          style: { fill: "surface-feature-start", stroke: "line-action" },
        },
        {
          id: "migration-signin-label",
          kind: "text",
          geometry: {
            x: 273,
            y: 60,
            text: "02 / SIGN-IN",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "brand-bright" },
        },
        {
          id: "migration-signin-title",
          kind: "text",
          geometry: {
            x: 273,
            y: 82,
            text: "Existing password",
            family: "Arial,sans-serif",
            size: 17,
            weight: "bold",
          },
          style: { text: "ink" },
        },
        {
          id: "migration-verification",
          kind: "rect",
          geometry: { x: 130, y: 136, width: 240, height: 60, radius: 7 },
          style: { fill: "surface-feature-start", stroke: "line-action" },
        },
        {
          id: "migration-verification-label",
          kind: "text",
          geometry: {
            x: 143,
            y: 154,
            text: "03 / VERIFICATION",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "brand-bright" },
        },
        {
          id: "migration-verification-title",
          kind: "text",
          geometry: {
            x: 143,
            y: 176,
            text: "Verify SHA-1 hash",
            family: "Arial,sans-serif",
            size: 17,
            weight: "bold",
          },
          style: { text: "ink" },
        },
        {
          id: "migration-upgrade",
          kind: "rect",
          geometry: { x: 130, y: 230, width: 240, height: 60, radius: 7 },
          style: {
            fill: "line-header",
            stroke: "brand-bright",
            strokeOpacity: 0.7,
          },
        },
        {
          id: "migration-upgrade-label",
          kind: "text",
          geometry: {
            x: 143,
            y: 248,
            text: "04 / UPGRADE",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "brand" },
        },
        {
          id: "migration-upgrade-title",
          kind: "text",
          geometry: {
            x: 143,
            y: 270,
            text: "Store Argon2 hash",
            family: "Arial,sans-serif",
            size: 17,
            weight: "bold",
          },
          style: { text: "ink" },
        },
        {
          id: "migration-connection-account",
          points: [
            [240, 72],
            [253, 72],
          ],
          style: { stroke: "brand-bright", width: 1.5 },
          arrow: arrow("migration-primary", "brand-bright"),
        },
        {
          id: "migration-connection-signin",
          points: [
            [370, 102],
            [370, 117],
            [250, 117],
            [250, 129],
          ],
          style: { stroke: "brand-bright", width: 1.5 },
          arrow: arrow("migration-primary", "brand-bright"),
        },
        {
          id: "migration-connection-upgrade",
          points: [
            [250, 196],
            [250, 223],
          ],
          style: { stroke: "brand-bright", width: 1.5 },
          arrow: arrow("migration-primary", "brand-bright"),
        },
      ],
      compact: migrationCompact,
      note: {
        text: "5,000+ accounts. Credentials were upgraded on successful sign-in instead of forcing a mass password reset.",
        emphasis: ["5,000+ accounts."],
      },
      footerLabel: "Simplified workflow",
      link: { label: "Explore the case study", href: content.migration.path },
    },
    {
      id: "security",
      tabLabel: "Security",
      title: "Server-enforced step-up authentication",
      description:
        "A protected request is held; the user completes a six-digit challenge and the server checks session-bound approval before the client resumes the action.",
      canvas: {
        x: 0,
        y: 0,
        width: 500,
        height: 336,
      },
      items: [
        {
          id: "security-heading",
          kind: "text",
          geometry: {
            x: 20,
            y: 20,
            text: "STEP-UP AUTHENTICATION",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "brand-bright" },
        },
        {
          id: "security-window-1",
          kind: "text",
          geometry: {
            x: 390,
            y: 218,
            text: "5-MIN",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "brand" },
        },
        {
          id: "security-window-2",
          kind: "text",
          geometry: {
            x: 390,
            y: 234,
            text: "WINDOW",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "brand" },
        },
        {
          id: "security-client-request",
          kind: "rect",
          geometry: { x: 123, y: 34, width: 254, height: 57, radius: 7 },
          style: { fill: "surface-feature-start", stroke: "line-action" },
        },
        {
          id: "security-client-request-label",
          kind: "text",
          geometry: {
            x: 136,
            y: 52,
            text: "01 / CLIENT",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "brand-bright" },
        },
        {
          id: "security-client-request-title",
          kind: "text",
          geometry: {
            x: 136,
            y: 74,
            text: "Protected action",
            family: "Arial,sans-serif",
            size: 17,
            weight: "bold",
          },
          style: { text: "ink" },
        },
        {
          id: "security-challenge",
          kind: "rect",
          geometry: { x: 123, y: 115, width: 254, height: 57, radius: 7 },
          style: { fill: "surface-feature-start", stroke: "line-action" },
        },
        {
          id: "security-challenge-label",
          kind: "text",
          geometry: {
            x: 136,
            y: 133,
            text: "02 / CHALLENGE",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "brand-bright" },
        },
        {
          id: "security-challenge-title",
          kind: "text",
          geometry: {
            x: 136,
            y: 155,
            text: "6-digit verification",
            family: "Arial,sans-serif",
            size: 17,
            weight: "bold",
          },
          style: { text: "ink" },
        },
        {
          id: "security-server",
          kind: "rect",
          geometry: { x: 123, y: 196, width: 254, height: 57, radius: 7 },
          style: {
            fill: "line-header",
            stroke: "brand-bright",
            strokeOpacity: 0.7,
          },
        },
        {
          id: "security-server-label",
          kind: "text",
          geometry: {
            x: 136,
            y: 214,
            text: "03 / SERVER",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "brand" },
        },
        {
          id: "security-server-title",
          kind: "text",
          geometry: {
            x: 136,
            y: 236,
            text: "Check session approval",
            family: "Arial,sans-serif",
            size: 17,
            weight: "bold",
          },
          style: { text: "ink" },
        },
        {
          id: "security-client-resume",
          kind: "rect",
          geometry: { x: 123, y: 277, width: 254, height: 50, radius: 7 },
          style: { fill: "surface-feature-start", stroke: "line-action" },
        },
        {
          id: "security-client-resume-label",
          kind: "text",
          geometry: {
            x: 136,
            y: 295,
            text: "04 / CLIENT",
            family: "monospace",
            size: 12.5,
          },
          style: { text: "brand-bright" },
        },
        {
          id: "security-client-resume-title",
          kind: "text",
          geometry: {
            x: 136,
            y: 317,
            text: "Resume action",
            family: "Arial,sans-serif",
            size: 17,
            weight: "bold",
          },
          style: { text: "ink" },
        },
        {
          id: "security-connection-request",
          points: [
            [250, 91],
            [250, 108],
          ],
          style: { stroke: "brand-bright", width: 1.5 },
          arrow: arrow("security-primary", "brand-bright"),
        },
        {
          id: "security-connection-challenge",
          points: [
            [250, 172],
            [250, 189],
          ],
          style: { stroke: "brand-bright", width: 1.5 },
          arrow: arrow("security-primary", "brand-bright"),
        },
        {
          id: "security-connection-server",
          points: [
            [250, 253],
            [250, 270],
          ],
          style: { stroke: "brand-bright", width: 1.5 },
          arrow: arrow("security-primary", "brand-bright"),
        },
      ],
      compact: securityCompact,
      note: {
        text: "Server-enforced approval. Sensitive actions require fresh verification without interrupting routine portal use.",
        emphasis: ["Server-enforced approval."],
      },
      footerLabel: "Simplified workflow",
      link: { label: "Explore the case study", href: content.stepUp.path },
    },
  ],
};
