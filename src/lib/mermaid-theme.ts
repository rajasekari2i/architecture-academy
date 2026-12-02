/**
 * Mermaid theme mapped onto the design-reference palette (tokens.css).
 *
 * Diagrams are rendered to inline SVG at build time, which happens in a
 * headless browser with no access to our CSS custom properties — so the
 * literal hex values are repeated here. Keep them in sync with
 * src/styles/tokens.css if the palette ever changes.
 */
export const palette = {
  bg: '#070B14',
  surface: '#0E1525',
  surface2: '#131C30',
  surfaceAccent: '#131F45',
  text: '#FFFFFF',
  text1: '#E6EAF2',
  text2: '#C2C9D6',
  muted: '#A9B2C3',
  accent: '#7C9CFF',
  accentSoft: '#9DB4FF',
  accentPale: '#C7D4FF',
  amber: '#FFB547',
  hair: '#2A3348',
} as const;

/** Passed to mermaid.initialize() inside the render browser. */
export const mermaidConfig = {
  startOnLoad: false,
  theme: 'base' as const,
  // Must match src/styles/diagram-font.css exactly — see the note there.
  fontFamily: 'GeistDiagram, Arial, sans-serif',
  fontSize: 14,
  flowchart: {
    curve: 'basis' as const,
    htmlLabels: true,
    padding: 16,
    nodeSpacing: 44,
    rankSpacing: 54,
    useMaxWidth: true,
  },
  sequence: {
    useMaxWidth: true,
    diagramMarginX: 12,
    diagramMarginY: 12,
    actorMargin: 48,
    boxMargin: 10,
    mirrorActors: false,
    wrap: true,
  },
  themeVariables: {
    darkMode: true,
    background: 'transparent',

    // --- nodes ---
    primaryColor: palette.surface2,
    primaryTextColor: palette.text1,
    primaryBorderColor: palette.accent,
    secondaryColor: palette.surfaceAccent,
    secondaryTextColor: palette.text1,
    secondaryBorderColor: palette.accentSoft,
    tertiaryColor: palette.surface,
    tertiaryTextColor: palette.text2,
    tertiaryBorderColor: palette.hair,

    mainBkg: palette.surface2,
    nodeBorder: palette.accent,
    nodeTextColor: palette.text1,

    // --- edges ---
    lineColor: palette.accentSoft,
    edgeLabelBackground: palette.bg,
    arrowheadColor: palette.accentSoft,

    // --- subgraph clusters ---
    clusterBkg: 'rgba(124,156,255,0.06)',
    clusterBorder: 'rgba(157,180,255,0.35)',

    titleColor: palette.text,
    textColor: palette.text2,

    // --- sequence diagrams ---
    actorBkg: palette.surface2,
    actorBorder: palette.accent,
    actorTextColor: palette.text1,
    actorLineColor: 'rgba(157,180,255,0.45)',
    signalColor: palette.accentSoft,
    signalTextColor: palette.text2,
    labelBoxBkgColor: palette.surfaceAccent,
    labelBoxBorderColor: palette.accentSoft,
    labelTextColor: palette.text1,
    loopTextColor: palette.text2,
    noteBkgColor: 'rgba(255,181,71,0.12)',
    noteBorderColor: palette.amber,
    noteTextColor: palette.text1,
    activationBkgColor: palette.surfaceAccent,
    activationBorderColor: palette.accent,
    sequenceNumberColor: palette.bg,
  },
};
