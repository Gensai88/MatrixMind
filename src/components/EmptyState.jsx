export default function EmptyState({ icon: Icon, title, children }) {
  return <div className="empty-state"><span className="empty-icon"><Icon size={22} /></span>
    <div><strong>{title}</strong><p>{children}</p></div>
  </div>;
}
