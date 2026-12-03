import { createTheme } from '@mui/material/styles';

const fontUi = '"Inter","Segoe UI",system-ui,-apple-system,"Helvetica Neue",Arial,sans-serif';
const fontBrand = '"Fraunces","Iowan Old Style",Georgia,serif';

export function createAppTheme(mode) {
  const dark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: dark ? '#f2a541' : '#c9720f',
        contrastText: dark ? '#241505' : '#ffffff',
      },
      secondary: { main: dark ? '#9db8dc' : '#1d3557' },
      success: { main: dark ? '#5fd0a3' : '#1f7a58' },
      error: { main: dark ? '#ff8179' : '#b23a2f' },
      warning: { main: dark ? '#ffbb63' : '#b8600d' },
      info: { main: dark ? '#9db8dc' : '#1d3557' },
      background: {
        default: dark ? '#0b1420' : '#f4f1ea',
        paper: dark ? '#141f2e' : '#fffdf9',
      },
      text: {
        primary: dark ? '#eef3fa' : '#152238',
        secondary: dark ? '#8c9cb3' : '#6f7b8d',
      },
      divider: dark ? '#25364a' : '#e7e0d2',
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: fontUi,
      h1: { fontFamily: fontBrand, fontWeight: 700, letterSpacing: '-0.03em' },
      h2: { fontFamily: fontBrand, fontWeight: 700, letterSpacing: '-0.02em' },
      h3: { fontFamily: fontBrand, fontWeight: 700, letterSpacing: '-0.02em' },
      h4: { fontWeight: 800, letterSpacing: '-0.02em' },
      h5: { fontWeight: 800, letterSpacing: '-0.02em' },
      h6: { fontWeight: 800, letterSpacing: '-0.01em' },
      button: { textTransform: 'none', fontWeight: 600, letterSpacing: 0 },
      overline: { letterSpacing: '0.12em', fontWeight: 700 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: { WebkitTextSizeAdjust: '100%' },
          body: {
            minWidth: 320,
            minHeight: '100dvh',
            backgroundColor: dark ? '#0b1420' : '#f4f1ea',
            backgroundImage: dark
              ? 'radial-gradient(1100px 520px at 100% -10%, rgba(242,165,65,0.10), transparent 60%), radial-gradient(900px 500px at -15% 0%, rgba(157,184,220,0.08), transparent 55%)'
              : 'radial-gradient(1100px 520px at 100% -10%, rgba(217,127,31,0.10), transparent 60%), radial-gradient(900px 500px at -15% 0%, rgba(21,34,56,0.06), transparent 55%)',
            backgroundAttachment: 'fixed',
            WebkitFontSmoothing: 'antialiased',
          },
          '*, *::before, *::after': { boxSizing: 'border-box' },
          button: { WebkitTapHighlightColor: 'transparent' },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { minHeight: 44, borderRadius: 12, fontWeight: 600 },
          sizeSmall: { minHeight: 36 },
        },
      },
      MuiCard: {
        styleOverrides: { root: { backgroundImage: 'none', borderRadius: 18 } },
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiOutlinedInput: {
        styleOverrides: { root: { borderRadius: 12 } },
      },
      MuiTextField: {
        defaultProps: { size: 'small', fullWidth: true },
      },
      MuiSelect: {
        defaultProps: { size: 'small' },
      },
      MuiAppBar: {
        defaultProps: { elevation: 0, color: 'inherit' },
      },
      MuiDialog: {
        styleOverrides: {
          paper: { borderRadius: 20, backgroundImage: 'none' },
        },
      },
      MuiBottomNavigationAction: {
        styleOverrides: {
          root: { minWidth: 0, paddingTop: 8, paddingBottom: 8 },
        },
      },
    },
  });
}
