import { Users, Wallet, Mail, Plus, RefreshCw, UserPlus, Receipt, ChevronRight } from 'lucide-react';
import { Stat, PanelHeading, Empty } from '../components/UI.jsx';
import { useApp, money, formatDate } from '../context/AppContext.jsx';
const pageStyles = `
.welcome-banner {
min-height: 172px;
border: 1px solid #cce9e9;
border-radius: 16px;
padding: 27px 30px;
display: flex;
justify-content: space-between;
align-items: center;
gap: 25px;
background: linear-gradient(112deg,#fff 0%,#e9f8f7 72%,#d6f1ef 100%);
overflow: hidden;
position: relative;
}
.welcome-banner:after {
content: '';
position: absolute;
width: 245px;
height: 245px;
border: 1px solid #c7e8e7;
border-radius: 50%;
right: 190px;
top: -138px;
pointer-events: none;
}
.welcome-banner h1 {
font: 800 clamp(22px,2.3vw,31px) Manrope,sans-serif;
letter-spacing: -1.1px;
margin: 8px 0 7px;
color: var(--navy);
}
.welcome-banner p {
font-size: 13px;
color: #637b85;
margin: 0;
line-height: 1.6;
}
.welcome-actions {
display: flex;
gap: 10px;
margin-top: 18px;
}
.banner-art {
position: relative;
z-index: 1;
width: 255px;
min-width: 210px;
height: 104px;
border: 1px solid #d2ebea;
border-radius: 13px;
background: #ffffff9e;
display: flex;
align-items: center;
justify-content: center;
gap: 18px;
color: #087f8c;
font: 800 16px Manrope;
text-align: center;
}
.art-circle {
width: 70px;
height: 70px;
border-radius: 50%;
background: #d5f0ed;
display: grid;
place-items: center;
color: #087f8c;
}
.create-tile {
border: 1px solid #0c8791;
border-radius: 13px;
background: linear-gradient(125deg,#0b929b,#086e7b);
color: white;
display: grid;
grid-template-columns: 42px 1fr;
grid-template-rows: 1fr 1fr;
align-items: center;
text-align: left;
padding: 16px 19px;
box-shadow: 0 4px 13px #087f8c1c;
}
.create-tile:hover {
background: linear-gradient(125deg,#0a858d,#075d68);
}
.create-plus {
grid-row: 1/3;
display: grid;
place-items: center;
width: 36px;
height: 36px;
border-radius: 10px;
background: #ffffff20;
}
.create-tile strong {
font: 700 14px Manrope;
align-self: end;
}
.create-tile small {
font-size: 10px;
color: #cce9e9;
align-self: start;
margin-top: 3px;
}
.activity-row {
display: flex;
align-items: center;
gap: 10px;
padding: 12px 2px;
border-bottom: 1px solid #f0f3f4;
}
.activity-row:last-child {
border-bottom: 0;
}
.activity-dot {
width: 8px;
height: 8px;
border-radius: 50%;
background: #0b8d95;
box-shadow: 0 0 0 4px #e1f4f3;
flex: 0 0 8px;
}
.green-dot {
background: #168653;
box-shadow: 0 0 0 4px #e5f7ee;
}
.activity-copy {
display: flex;
flex-direction: column;
gap: 4px;
flex: 1;
min-width: 0;
}
.activity-copy strong {
font-size: 11px;
font-weight: 600;
overflow: hidden;
text-overflow: ellipsis;
white-space: nowrap;
}
.activity-copy span {
font-size: 10px;
color: #83929a;
}
.activity-row>b {
font-size: 11px;
white-space: nowrap;
color: #234654;
}
@media (max-width:1050px) {
.banner-art {
width: 205px;
min-width: 185px;
}
.welcome-banner {
padding: 22px;
}
}
@media (max-width:760px) {
.welcome-banner {
padding: 20px;
min-height: 0;
}
.welcome-banner h1 {
font-size: 23px;
}
.welcome-banner p {
max-width: 390px;
}
.banner-art {
display: none;
}
}
@media (max-width:460px) {
.create-tile {
padding: 10px;
grid-template-columns: 29px 1fr;
}
.create-plus {
width: 26px;
height: 30px;
}
.create-tile strong {
font-size: 11px;
}
.create-tile small {
font-size: 9px;
}
.welcome-actions {
flex-wrap: wrap;
}
.welcome-banner h1 {
font-size: 21px;
}
.activity-row {
gap: 8px;
}
.activity-copy strong {
white-space: normal;
}
}
`;
export default function DashboardPage() {
  const app = useApp();
  const {
    user, groups, summary, invitations, friends, filtered, iconFor,
    setModal, loadDashboard, setSearch, setPage, loadGroup, respondInvite,
  } = app;
  const date = formatDate;

  return <div className="page-content">
  <style>{pageStyles}</style>
  <section className="welcome-banner">
    <div>
      <span className="eyebrow">YOUR MONEY, IN BALANCE</span>
      <h1>Welcome back, {user?.fullName?.split(' ')[0] || 'there'}.</h1>
      <p>Manage your groups, track balances and keep everyone in sync.</p>
      <div className="welcome-actions">
        <button className="btn primary" onClick={() => setModal('group')}>
          <Plus size={17} />Create group</button>
        <button className="btn ghost" onClick={loadDashboard}>
          <RefreshCw size={16} />Refresh</button>
      </div>
    </div>
    <div className="banner-art">
      <div className="art-circle">
        <Wallet size={45} />
      </div>
      <span>Better<br />together.</span>
    </div>
  </section>
  <section className="stats-grid">
    <Stat icon={<Users />} value={groups.length} label="My groups" tone="blue" />
    <Stat icon={<Wallet />} value={`${summary.totalBalance >= 0 ? '+' : '−'}${money(Math.abs(summary.totalBalance))}`} label="Overall balance" tone={summary.totalBalance >= 0 ? 'green' : 'red'} />
    <Stat icon={<Mail />} value={summary.pendingInvitations || invitations.length} label="Pending invitations" tone="gold" />
    <button className="create-tile" onClick={() => setModal('group')}>
      <span className="create-plus">
        <Plus size={25} />
      </span>
      <strong>Create group</strong>
      <small>Start a new group</small>
    </button>
  </section>
  <div className="dashboard-grid">
    <section className="panel">
      <PanelHeading icon={<Users />} title="My Groups" action="View all" onAction={() => {
          setSearch('');
          setPage('groups');
        }} />
      <div className="group-list">{filtered.length ? filtered.slice(0, 5).map(g => <button className="group-row" key={g.groupId} onClick={() => loadGroup(g.groupId)}>
          <div className="group-icon">{iconFor(g.category)}</div>
          <div className="group-meta">
            <strong>{g.groupName}</strong>
            <span>{g.memberCount || 1} members · {g.category}</span>
          </div>
          <span className="row-open">
            <ChevronRight size={19} />
          </span>
        </button>) : <Empty icon={<Users />} title="No groups yet" text="Create your first group to start tracking shared expenses." action={<button className="btn primary small-btn" onClick={() => setModal('group')}>
          <Plus size={15} />Create group</button>} />}</div>
    </section>
    <section className="panel">
      <PanelHeading icon={<UserPlus />} title="Registered Friends" />
      <div className="friend-list">{friends.length ? friends.slice(0, 4).map(f => 
<div className="friend-row">
  <div className="avatar pastel">
    {f.fullName.slice(0, 1).toUpperCase()}
  </div>

  <div className="friend-info">
    <strong>{f.fullName}</strong>
    <span>{f.email}</span>
  </div>

        </div>) : <Empty icon={<UserPlus />} title="Your circle starts here" text="Registered people will appear here." />}</div>
    </section>
    <section className="panel">
      <PanelHeading icon={<Mail />} title="My Invitations" action={invitations.length ? 'Refresh' : ''} onAction={loadDashboard} />
      <div className="invitation-list">{invitations.length ? invitations.slice(0, 3).map(i => <div className="invitation-card" key={i.invitationId}>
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
            <button className="btn outline small-btn" onClick={() => respondInvite(i.invitationId, 'reject')}>Decline</button>
          </div>
        </div>) : <Empty icon={<Mail />} title="No pending invitations" text="New group invitations will appear here." />}</div>
    </section>
    <section className="panel">
      <PanelHeading icon={<Receipt />} title="Recent Activity" />
      <div className="activity-list">{summary.recentActivity?.length ? summary.recentActivity.map((a, i) => <div className="activity-row" key={`${a.title}-${i}`}>
          <span className="activity-dot" />
          <div className="activity-copy">
            <strong>{a.fullName} added {a.title}</strong>
            <span>{a.groupName} · {date(a.createdAt)}</span>
          </div>
          <b>{money(a.amount)}</b>
        </div>) : <Empty icon={<Receipt />} title="Nothing to show yet" text="New expense activity will appear here." />}</div>
    </section>
  </div>
</div>;
}
