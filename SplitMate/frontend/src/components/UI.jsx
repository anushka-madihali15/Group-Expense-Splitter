import { AlertCircle, CheckCircle2 } from 'lucide-react';
export function Stat({
  icon,
  value,
  label,
  tone
}) {
  return <div className="stat-card">
  <div className={`stat-icon ${tone}`}>{icon}</div>
  <div className="stat-content">
    <strong>{value}</strong>
    <span>{label}</span>
  </div>
</div>;
}
export function PanelHeading({
  icon,
  title,
  action,
  onAction
}) {
  return <div className="panel-heading">
  <div className="panel-title-icon">{icon}</div>
  <h3>{title}</h3>{action && <button className="panel-action" onClick={onAction}>{action}</button>}</div>;
}
export function Empty({
  icon,
  title,
  text,
  action
}) {
  return <div className="empty-state">
  <div className="empty-icon">{icon}</div>
  <strong>{title}</strong>
  <p>{text}</p>{action}</div>;
}
export function Toast({
  notice
}) {
  return <div className={`toast ${notice.type}`}>
  <span>{notice.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}</span>{notice.text}</div>;
}
