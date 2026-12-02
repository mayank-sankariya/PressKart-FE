const TABS = [
  ['entry', 'Daily Entry'],
  ['sum', 'Summary'],
  ['pay', 'Payments'],
  ['cust', 'Customers'],
];

export default function BottomNav({ tab, onSelectTab }) {
  return (
    <nav>
      {TABS.map(([key, label]) => (
        <button
          key={key}
          type="button"
          className={tab === key ? 'on' : ''}
          onClick={() => onSelectTab(key)}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
