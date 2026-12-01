import { Outlet, useLocation, Navigate } from 'react-router-dom';
import { Wallet, LayoutDashboard, Users, UserPlus, Mail, LogOut, Search, LoaderCircle } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import ActionModal from './ActionModal.jsx';
import { Toast } from './UI.jsx';

export default function AuthenticatedLayout() {
  const location = useLocation();
  const app = useApp();

  if (!app.token) return <Navigate to="/login" replace />;

  const title = location.pathname.startsWith('/groups/')
    ? app.groupData?.group?.groupName || 'Group details'
    : ({
        '/dashboard': 'Dashboard',
        '/groups': 'My Groups',
        '/friends': 'Find Friends',
        '/invitations': 'My Invitations',
      }[location.pathname] || 'Dashboard');

  const isActive = (path) => location.pathname === path;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><Wallet size={22} /></span>
          <span>Split<span>Mate</span><small>Split. Settle. Smile.</small></span>
        </div>
        <nav>
          <button className={isActive('/dashboard') ? 'nav-item active' : 'nav-item'} onClick={() => app.setPage('dashboard')}>
            <LayoutDashboard size={18} />Dashboard
          </button>
          <button className={isActive('/groups') ? 'nav-item active' : 'nav-item'} onClick={() => app.setPage('groups')}>
            <Users size={18} />My Groups
          </button>
          <button className={isActive('/friends') ? 'nav-item active' : 'nav-item'} onClick={() => app.setPage('friends')}>
            <UserPlus size={18} />Find Friends
          </button>
          <button className={isActive('/invitations') ? 'nav-item active' : 'nav-item'} onClick={() => app.setPage('invitations')}>
            <Mail size={18} />My Invitations
            {app.invitations.length > 0 && <span className="nav-count">{app.invitations.length}</span>}
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="avatar">{(app.user?.fullName || 'U').slice(0, 1).toUpperCase()}</div>
            <div><strong>{app.user?.fullName || 'Account'}</strong><small>{app.user?.email}</small></div>
          </div>
          <button className="nav-item logout" onClick={app.logout}><LogOut size={18} />Log out</button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="eyebrow">YOUR SHARED MONEY, SIMPLIFIED</span>
            <h2>{title}</h2>
          </div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={17} />
              <input value={app.search} onChange={(event) => app.setSearch(event.target.value)} placeholder="Search groups..." />
            </div>
            <div className="profile-chip">
              <div className="avatar small">{(app.user?.fullName || 'U').slice(0, 1).toUpperCase()}</div>
              <span>{app.user?.fullName?.split(' ')[0] || 'Account'}</span>
            </div>
          </div>
        </header>
        {app.busy && <div className="loading-line"><LoaderCircle className="spin" size={16} /> Loading your latest data…</div>}
        <Outlet />
      </main>

      {app.notice && <Toast notice={app.notice} />}
      <ActionModal
        modal={app.modal}
        setModal={app.setModal}
        busy={app.busy}
        groupForm={app.groupForm}
        setGroupForm={app.setGroupForm}
        createGroup={app.createGroup}
        expenseForm={app.expenseForm}
        setExpenseForm={app.setExpenseForm}
        groupData={app.groupData}
        changeParticipants={app.changeParticipants}
        createExpense={app.createExpense}
        inviteEmail={app.inviteEmail}
        setInviteEmail={app.setInviteEmail}
        invite={app.invite}
        settleForm={app.settleForm}
        setSettleForm={app.setSettleForm}
        settle={app.settle}
      />
    </div>
  );
}
