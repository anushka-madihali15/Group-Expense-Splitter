import { UserPlus, Mail } from 'lucide-react';
import { useState } from 'react';
import { Empty } from '../components/UI.jsx';
import { useApp } from '../context/AppContext.jsx';
const pageStyles = `
.friend-row:last-child {
border-bottom: 0;
}
.friend-info strong {
font-size: 12px;
color: #173746;
}
.friend-info span {
font-size: 10px;
color: #7c8d95;
}
.friend-row {
display: flex;
align-items: center;
gap: 10px;
padding: 10px 1px;
border-bottom: 1px solid #edf1f3;
}
.avatar.pastel {
background: #e1f3f0;
color: #0a737c;
}
.friend-info {
display: flex;
flex-direction: column;
gap: 4px;
min-width: 0;
flex: 1;
}
.friend-info strong, .friend-info span {
overflow: hidden;
text-overflow: ellipsis;
white-space: nowrap;
}
.invite-group-row {
display: flex;
align-items: center;
gap: 12px;
flex-wrap: wrap;
margin: 14px 0 18px;
}
.invite-group-label {
display: inline-block;
margin: 0;
padding: 0;
color: #183646;
font-size: 14px;
font-weight: 600;
line-height: 1.5;
white-space: nowrap;
}
.invite-group-select {
width: 220px;
min-height: 42px;
padding: 9px 12px;
margin: 0;
border: 1px solid #e4ecef;
border-radius: 9px;
background: #fff;
color: #183646;
font-family: inherit;
font-size: 13px;
cursor: pointer;
outline: none;
box-sizing: border-box;
transition: border-color 0.2s ease, box-shadow 0.2s ease;
}
.invite-group-select:hover {
border-color: #10a5a8;
}
.invite-group-select:focus {
border-color: #087f8c;
box-shadow: 0 0 0 3px rgba(8, 127, 140, 0.12);
}
@media (max-width: 460px) {
.invite-group-row {
align-items: flex-start;
flex-direction: column;
gap: 8px;
}
.invite-group-select {
width: 100%;
}
}
`;
export default function FriendsPage() {
  const { friends, groups, inviteFriend } = useApp();
  const [groupId, setGroupId] = useState('');
  return <div className="page-content">
  <style>{pageStyles}</style>
  <section className="panel">
    <div className="panel-heading">
      <div className="panel-title-icon">
        <UserPlus />
      </div>
      <h3>Registered Friends</h3>
    </div>

    <p className="modal-description">
      Choose a group, then invite a registered user. They join only after
      accepting the invitation.
    </p>

    <div className="invite-group-row">
      <label htmlFor="inviteGroup" className="invite-group-label">
        Invite to group
      </label>

      <select id="inviteGroup" className="invite-group-select" value={groupId} onChange={e => setGroupId(e.target.value)}>
        <option value="">Select a group</option>

        {groups.map(g => <option key={g.groupId} value={g.groupId}>
          {g.groupName}
        </option>)}
      </select>
    </div>

    <div className="friend-list">
      {friends.length ? friends.map(f => <div className="friend-row" key={f.userId}>
        <div className="avatar pastel">
          {f.fullName.slice(0, 1).toUpperCase()}
        </div>

        <div className="friend-info">
          <strong>{f.fullName}</strong>
          <span>{f.email}</span>
        </div>

        <button className="btn outline small-btn" disabled={!groupId} onClick={() => inviteFriend(f, Number(groupId))}>
          <Mail size={15} />
          Invite
        </button>
      </div>) : <Empty icon={<UserPlus />} title="No other registered users" text="Other registered accounts will appear here." />}
    </div>
  </section>
</div>;
}
