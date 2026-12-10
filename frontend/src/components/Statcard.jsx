export default function StatCard({ title, value, change, icon: Icon }) {
  return (
    <div className="stat-card">

      {/* Card header */}
      <div className="stat-top">

        <span>{title}</span>

        <div className="stat-icon">
          <Icon size={22} />
        </div>

      </div>

      {/* Main value */}
      <h2>{value}</h2>

      {/* Description */}
      <p className="stat-change">{change}</p>

    </div>
  );
}