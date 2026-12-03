import { Box, BottomNavigation, BottomNavigationAction, Paper, Tab, Tabs } from '@mui/material';
import EditNoteIcon from '@mui/icons-material/EditNote';
import InsightsIcon from '@mui/icons-material/Insights';
import PaymentsIcon from '@mui/icons-material/Payments';
import PeopleIcon from '@mui/icons-material/People';

const items = [
  { value: 'entry', label: 'Daily entry', icon: <EditNoteIcon /> },
  { value: 'summary', label: 'Summary', icon: <InsightsIcon /> },
  { value: 'pay', label: 'Payments', icon: <PaymentsIcon /> },
  { value: 'cust', label: 'Customers', icon: <PeopleIcon /> },
];

export function DesktopTabs({ tab, onSelectTab }) {
  return (
    <Box sx={{ display: { xs: 'none', sm: 'block' }, mb: 2.5 }}>
      <Tabs
        value={tab}
        onChange={(_, value) => onSelectTab(value)}
        variant="fullWidth"
        sx={{
          bgcolor: 'background.paper',
          borderRadius: 3,
          border: 1,
          borderColor: 'divider',
          minHeight: 52,
        }}
      >
        {items.map((item) => (
          <Tab
            key={item.value}
            value={item.value}
            label={item.label}
            icon={item.icon}
            iconPosition="start"
            sx={{ minHeight: 52, gap: 1 }}
          />
        ))}
      </Tabs>
    </Box>
  );
}

export default function BottomNav({ tab, onSelectTab }) {
  return (
    <Paper
      elevation={8}
      sx={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: (t) => t.zIndex.appBar,
        display: { xs: 'block', sm: 'none' },
        borderTop: 1,
        borderColor: 'divider',
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      <BottomNavigation
        showLabels
        value={tab}
        onChange={(_, value) => onSelectTab(value)}
        sx={{ bgcolor: 'transparent' }}
      >
        {items.map((item) => (
          <BottomNavigationAction
            key={item.value}
            value={item.value}
            label={item.label}
            icon={item.icon}
          />
        ))}
      </BottomNavigation>
    </Paper>
  );
}
