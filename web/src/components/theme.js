// MobiusBot skins translated to MUI. Token values live in themeTokens.js.

import { DEFAULT_DARK_SKIN, DEFAULT_LIGHT_SKIN, SKIN_DEFINITIONS } from "./themeTokens";

export { DEFAULT_DARK_SKIN, DEFAULT_LIGHT_SKIN, getSkinCssVariables, isKnownSkin, resolveThemeId, skinMode } from "./themeTokens";

/** @type {import("@mui/material").ThemeOptions} */
const baseThemeOptions = {
  components: {
    MuiListItemIcon: {
      styleOverrides: {
        root: {
          minWidth: "36px",
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          ":last-child": {
            paddingBottom: "16px",
          },
        },
      },
    },
    MuiCardActions: {
      styleOverrides: {
        root: {
          overflowX: "auto",
        },
      },
    },
  },
};

const normalizeColor = (value) => {
  if (typeof value !== "string" || !/^#[0-9a-f]{8}$/i.test(value)) {
    return value;
  }
  const r = parseInt(value.slice(1, 3), 16);
  const g = parseInt(value.slice(3, 5), 16);
  const b = parseInt(value.slice(5, 7), 16);
  const a = parseInt(value.slice(7, 9), 16) / 255;
  return `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(3))})`;
};

const normalizeTokens = (definition) => Object.fromEntries(Object.entries(definition).map(([key, value]) => [key, normalizeColor(value)]));

const createShadows = (rgb) => [
  "none",
  ...Array.from({ length: 24 }, (_, index) => {
    const depth = index + 1;
    const y = Math.min(1 + depth * 2, 24);
    const blur = Math.min(3 + depth * 4, 64);
    const alpha = Math.min(0.05 + depth * 0.015, 0.38).toFixed(3);
    return `0 ${y}px ${blur}px rgba(${rgb}, ${alpha})`;
  }),
];

/** @returns {import("@mui/material").ThemeOptions} */
const buildThemeOptions = (definition) => {
  const tokens = normalizeTokens(definition);
  const {
    id,
    mode,
    fontFamily,
    radiusLg,
    radiusXl,
    app,
    panel,
    raised,
    raisedHover,
    composerRing,
    card,
    menu,
    inset,
    control,
    hairline,
    ink,
    inkSecondary,
    inkTertiary,
    accent,
    accentBorder,
    accentText,
    focus,
    accentInk,
    bubbleUser,
    bubbleUserInk,
    success,
    successInk,
    danger,
    dangerInk,
    warning,
    warningInk,
    scrollbar,
  } = tokens;
  const shadows = createShadows(mode === "light" ? "13, 21, 34" : "0, 0, 0");
  const tooltipBackground = mode === "light" ? ink : raised;
  const tooltipInk = mode === "light" ? app : ink;
  const composerBorder = composerRing === "transparent" ? hairline : composerRing;
  const isPop = id === "pop";
  const alertSeverityStyle = (color) => ({
    backgroundColor: inset,
    color: ink,
    borderColor: hairline,
    "& .MuiAlert-icon": {
      color,
    },
  });

  return {
    ...baseThemeOptions,
    shape: {
      borderRadius: radiusLg,
    },
    typography: {
      fontFamily,
      fontWeightBold: 600,
      h5: {
        fontWeight: 600,
        letterSpacing: "-0.015em",
      },
      h6: {
        fontWeight: 600,
        letterSpacing: "-0.01em",
      },
      button: {
        fontWeight: 500,
        textTransform: "none",
        letterSpacing: 0,
      },
    },
    shadows,
    palette: {
      mode,
      primary: {
        main: accent,
        light: accentBorder,
        dark: accentText,
        contrastText: accentInk,
      },
      secondary: {
        main: accentBorder,
        contrastText: accentInk,
      },
      error: {
        main: danger,
        contrastText: dangerInk,
      },
      success: {
        main: success,
        contrastText: successInk,
      },
      warning: {
        main: warning,
        contrastText: warningInk,
      },
      info: {
        main: accent,
        contrastText: accentInk,
      },
      background: {
        default: app,
        paper: menu,
      },
      text: {
        primary: ink,
        secondary: inkSecondary,
        disabled: inkTertiary,
      },
      divider: hairline,
      action: {
        active: ink,
        hover: raised,
        selected: raisedHover,
        focus: `${accent}33`,
        disabled: inkTertiary,
        disabledBackground: control,
      },
      bifrost: {
        ...tokens,
        focus,
        composerRing: composerBorder,
        bubbleUser,
        bubbleUserInk,
        scrollbar,
      },
    },
    components: {
      ...baseThemeOptions.components,
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: app,
            color: ink,
            fontFamily,
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
          },
          "*::selection": {
            backgroundColor: `${accent}33`,
            color: ink,
          },
          "*": {
            scrollbarColor: `${scrollbar} transparent`,
            scrollbarWidth: "thin",
          },
        },
      },
      MuiAppBar: {
        defaultProps: {
          elevation: 0,
          color: "inherit",
        },
        styleOverrides: {
          root: {
            backgroundColor: panel,
            color: ink,
            borderBottom: isPop ? `2px solid ${ink}` : `1px solid ${hairline}`,
            backgroundImage: "none",
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundColor: panel,
            borderRight: isPop ? `2px solid ${ink}` : `1px solid ${hairline}`,
            backgroundImage: "none",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundColor: menu,
            backgroundImage: "none",
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundColor: card,
            border: isPop ? `2px solid ${ink}` : `1px solid ${hairline}`,
            borderRadius: radiusXl,
            boxShadow: isPop ? `3px 3px 0 ${ink}` : "none",
            backgroundImage: "none",
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundColor: menu,
            border: isPop ? `2px solid ${ink}` : `1px solid ${hairline}`,
            borderRadius: radiusXl,
            backgroundImage: "none",
            boxShadow: isPop ? `6px 6px 0 ${ink}` : shadows[12],
            "&.MuiDialog-paperFullScreen": {
              borderRadius: 0,
              border: "none",
            },
          },
        },
      },
      MuiPopover: {
        styleOverrides: {
          paper: {
            backgroundColor: menu,
            border: isPop ? `2px solid ${ink}` : `1px solid ${hairline}`,
            borderRadius: radiusLg,
            backgroundImage: "none",
            boxShadow: isPop ? `6px 6px 0 ${ink}` : shadows[12],
          },
        },
      },
      MuiMenu: {
        styleOverrides: {
          paper: {
            backgroundColor: menu,
            border: isPop ? `2px solid ${ink}` : `1px solid ${hairline}`,
            borderRadius: radiusLg,
            backgroundImage: "none",
            boxShadow: isPop ? `6px 6px 0 ${ink}` : shadows[12],
          },
          list: {
            paddingTop: 6,
            paddingBottom: 6,
          },
        },
      },
      MuiMenuItem: {
        styleOverrides: {
          root: {
            minHeight: 38,
            marginLeft: 6,
            marginRight: 6,
            paddingLeft: 10,
            paddingRight: 10,
            borderRadius: Math.max(radiusLg - 2, 6),
            "&:hover": {
              backgroundColor: raised,
            },
            "&.Mui-selected": {
              backgroundColor: raisedHover,
              "&:hover": {
                backgroundColor: raisedHover,
              },
            },
          },
        },
      },
      MuiListSubheader: {
        styleOverrides: {
          root: {
            backgroundColor: panel,
            color: inkSecondary,
            fontSize: "0.75rem",
            fontWeight: 600,
            lineHeight: "32px",
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: radiusLg,
            "&:hover": {
              backgroundColor: raised,
            },
            "&.Mui-selected": {
              backgroundColor: raisedHover,
              "&:hover": {
                backgroundColor: raisedHover,
              },
            },
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            borderRadius: radiusLg,
            fontWeight: isPop ? 700 : 500,
            minHeight: 38,
            paddingInline: 16,
            ...(isPop
              ? {
                  border: `2px solid ${ink}`,
                  boxShadow: `2px 2px 0 ${ink}`,
                  "&.Mui-disabled": {
                    borderColor: hairline,
                    boxShadow: "none",
                    opacity: 0.55,
                  },
                }
              : {}),
          },
          sizeSmall: {
            minHeight: 32,
            paddingInline: 12,
          },
          sizeLarge: {
            minHeight: 44,
            paddingInline: 20,
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: isPop ? "9999px" : radiusLg,
            ...(isPop
              ? {
                  border: `2px solid ${ink}`,
                  boxShadow: `2px 2px 0 ${ink}`,
                  backgroundColor: card,
                  "&.Mui-disabled": {
                    borderColor: hairline,
                    boxShadow: "none",
                    opacity: 0.55,
                  },
                }
              : {}),
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: radiusLg,
            backgroundColor: inset,
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: accentBorder,
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: accent,
              borderWidth: 1,
            },
          },
          notchedOutline: {
            borderColor: hairline,
          },
        },
      },
      MuiInput: {
        styleOverrides: {
          root: {
            "&:before": {
              borderBottomColor: hairline,
            },
            "&:hover:not(.Mui-disabled):before": {
              borderBottomColor: accentBorder,
            },
            "&:after": {
              borderBottomColor: accent,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: Math.max(radiusLg - 2, 6),
            fontWeight: 500,
            "&.MuiChip-outlined": {
              backgroundColor: control,
              borderColor: hairline,
            },
            "&.MuiChip-filled": {
              backgroundColor: raised,
              color: ink,
            },
          },
        },
      },
      MuiAutocomplete: {
        styleOverrides: {
          paper: {
            backgroundColor: menu,
            border: isPop ? `2px solid ${ink}` : `1px solid ${hairline}`,
            borderRadius: radiusLg,
            boxShadow: isPop ? `6px 6px 0 ${ink}` : shadows[12],
          },
          option: {
            borderRadius: Math.max(radiusLg - 2, 6),
            marginLeft: 6,
            marginRight: 6,
            minHeight: 36,
            '&[aria-selected="true"]': {
              backgroundColor: raisedHover,
            },
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: radiusLg,
            border: `1px solid ${hairline}`,
            "& .MuiAlert-message": {
              paddingTop: 1,
              paddingBottom: 1,
            },
            "& .MuiAlert-action": {
              display: "flex",
              alignItems: "center",
              paddingTop: 0,
            },
            "& .MuiAlert-message .MuiButton-root": {
              minHeight: 30,
              color: accentText,
            },
            "&.MuiAlert-standard.MuiAlert-colorWarning": alertSeverityStyle(warning),
            "&.MuiAlert-standard.MuiAlert-colorError": alertSeverityStyle(danger),
            "&.MuiAlert-standard.MuiAlert-colorSuccess": alertSeverityStyle(success),
            "&.MuiAlert-standard.MuiAlert-colorInfo": alertSeverityStyle(accent),
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            backgroundColor: tooltipBackground,
            color: tooltipInk,
            borderRadius: Math.max(radiusLg - 2, 6),
            fontSize: "0.75rem",
            padding: "6px 10px",
          },
          arrow: {
            color: tooltipBackground,
          },
        },
      },
      MuiSnackbarContent: {
        styleOverrides: {
          root: {
            backgroundColor: tooltipBackground,
            color: tooltipInk,
            borderRadius: radiusLg,
            fontWeight: 500,
          },
        },
      },
      MuiLink: {
        styleOverrides: {
          root: {
            color: accentText,
            textUnderlineOffset: "3px",
            "&:hover": {
              color: accent,
            },
          },
        },
      },
      MuiBackdrop: {
        styleOverrides: {
          root: {
            backgroundColor: "rgba(7, 7, 7, 0.58)",
          },
        },
      },
    },
  };
};

export const SKINS = SKIN_DEFINITIONS.map((definition) => ({
  id: definition.id,
  name: definition.name,
  mode: definition.mode,
  preview: {
    app: definition.app,
    panel: definition.panel,
    card: definition.card,
    accent: definition.accent,
    ink: definition.ink,
  },
}));

export const THEMES = Object.fromEntries(SKIN_DEFINITIONS.map((definition) => [definition.id, buildThemeOptions(definition)]));

/** @type {import("@mui/material").ThemeOptions} */
export const lightTheme = THEMES[DEFAULT_LIGHT_SKIN];

/** @type {import("@mui/material").ThemeOptions} */
export const darkTheme = THEMES[DEFAULT_DARK_SKIN];
