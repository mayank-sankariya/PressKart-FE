export default function Header({ customers, currentId, month, onSelectCustomer, onChangeMonth }) {
  return (
    <header>
      <h1>PressKart</h1>
      <div className="row">
        <select
          id="cust"
          value={currentId || ''}
          onChange={(e) => onSelectCustomer(e.target.value)}
        >
          {customers.length ? (
            customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))
          ) : (
            <option value="">No customer yet</option>
          )}
        </select>
        <input
          type="month"
          id="month"
          value={month}
          onChange={(e) => {
            if (e.target.value) onChangeMonth(e.target.value);
          }}
        />
      </div>
    </header>
  );
}
