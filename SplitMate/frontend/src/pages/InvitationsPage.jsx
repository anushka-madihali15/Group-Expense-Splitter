import { Mail } from 'lucide-react';
import { Empty } from '../components/UI.jsx';
import { useApp, formatDate } from '../context/AppContext.jsx';
const pageStyles = `
.invitation-card {
margin: 8px 0;
padding: 10px;
border: 1px solid #d8ebeb;
border-radius: 11px;
background: #f7fbfb;
display: flex;
align-items: center;
gap: 11px;
}
.invite-icon {
width: 38px;
height: 38px;
display: grid;
place-items: center;
border-radius: 50%;
background: #dff2f0;
color: #087f8c;
flex: 0 0 38px;
}
.invite-text {
display: flex;
flex-direction: column;
gap: 3px;
min-width: 0;
flex: 1;
}
.invite-text strong {
font-size: 12px;
}
.invite-text span, .invite-text small {
font-size: 10px;
color: #748891;
}
.invite-actions {
display: flex;
gap: 6px;
flex-wrap: wrap;
}
@media (max-width:760px) {
.invite-actions {
flex-direction: column;
}
}
@media (max-width:460px) {
.invitation-card {
flex-wrap: wrap;
}
.invite-actions {
flex-direction: row;
width: 100%;
padding-left: 49px;
}
}
`;
export default function InvitationsPage() {
  const { invitations, respondInvite, loadDashboard } = useApp();
  const date = formatDate;

  return <div className="page-content">
  <style>{pageStyles}</style>
  <section className="panel">
    <div className="panel-heading">
      <div className="panel-title-icon">
        <Mail />
      </div>
      <h3>My Invitations</h3>
      <button className="btn outline small-btn" onClick={loadDashboard}>Refresh</button>
    </div>
    <div className="invitation-list">{invitations.length ? invitations.map(i => <div className="invitation-card" key={i.invitationId}>
        <div className="invite-icon">
          <Mail size={20} />
        </div>
        <div className="invite-text">
          <strong>{i.groupName}</strong>
          <span>Invited by {i.invitedByName}</span>
          <small>{date(i.createdAt)}</small>
        </div>
        <div className="invite-actions">
          <button className="btn primary small-btn" onClick={() => respondInvite(i.invitationId, 'accept')}>Accept</button>
          <button className="btn outline small-btn" onClick={() => respondInvite(i.invitationId, 'reject')}>Reject</button>
        </div>
      </div>) : <Empty icon={<Mail />} title="No pending invitations" text="Invitations from other users will appear here." />}</div>
  </section>
</div>;
}
