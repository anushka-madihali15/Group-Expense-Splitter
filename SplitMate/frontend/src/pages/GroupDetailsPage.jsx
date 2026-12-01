import { Users, Receipt, ArrowUpRight, HandCoins, ArrowLeft, UserPlus, Plus, Download, Trash2 } from 'lucide-react';
import { Stat, PanelHeading, Empty } from '../components/UI.jsx';
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useApp, money, formatDate } from '../context/AppContext.jsx';
const pageStyles = `
.group-hero h1 {
font: 800 clamp(22px,2.3vw,31px) Manrope,sans-serif;
letter-spacing: -1.1px;
margin: 8px 0 7px;
color: var(--navy);
}
.group-hero p {
font-size: 13px;
color: #637b85;
margin: 0;
line-height: 1.6;
}
.back-link {
display: inline-flex;
align-items: center;
gap: 7px;
border: 0;
background: transparent;
color: #0b7e88;
font-size: 12px;
font-weight: 700;
margin-bottom: 15px;
padding: 0;
}
.group-hero {
display: flex;
justify-content: space-between;
align-items: center;
gap: 20px;
border: 1px solid #cde7e8;
border-radius: 15px;
background: linear-gradient(110deg,#fff,#e8f8f6);
padding: 22px 25px;
}
.group-hero h1 {
margin-top: 5px;
}
.hero-buttons {
display: flex;
gap: 8px;
flex-wrap: wrap;
}
.group-stats {
margin-top: 13px;
}
.group-stats .stat-card {
min-height: 85px;
}
.group-grid {
margin-top: 14px;
}
.expense-row {
display: flex;
align-items: center;
gap: 11px;
padding: 12px 0;
border-bottom: 1px solid #edf1f3;
}
.expense-row:last-child {
border-bottom: 0;
}
.expense-symbol {
width: 38px;
height: 38px;
flex: 0 0 38px;
border-radius: 10px;
background: #e5f4f3;
color: #087f8c;
display: grid;
place-items: center;
}
.expense-info {
display: flex;
flex-direction: column;
gap: 4px;
min-width: 0;
flex: 1;
}
.expense-info strong {
font-size: 12px;
}
.expense-info span, .expense-info small {
font-size: 10px;
color: #7b8d95;
line-height: 1.5;
}
.expense-amount {
display: flex;
flex-direction: column;
align-items: flex-end;
gap: 5px;
}
.expense-amount>strong {
font-size: 12px;
white-space: nowrap;
}
.balance-row {
display: flex;
align-items: center;
gap: 10px;
padding: 10px 1px;
border-bottom: 1px solid #eff3f4;
}
.balance-name {
display: flex;
flex-direction: column;
gap: 3px;
flex: 1;
min-width: 0;
}
.balance-name strong {
font-size: 11px;
}
.balance-name span {
font-size: 10px;
color: #83929a;
}
.balance-row>b {
font-size: 11px;
white-space: nowrap;
}
.positive {
color: #168653;
}
.negative {
color: #c84949;
}
.neutral {
color: #71858e;
}
.panel-subhead {
display: flex;
justify-content: space-between;
align-items: center;
padding: 15px 0 8px;
font-size: 12px;
}
.panel-subhead span {
font-size: 10px;
color: #8a9aa1;
}
.transfer-row {
display: flex;
align-items: center;
justify-content: space-between;
gap: 12px;
padding: 9px 0;
border-bottom: 1px solid #eff3f4;
font-size: 10px;
}
.transfer-row>div {
line-height: 1.6;
}
.transfer-row b {
font-size: 11px;
white-space: nowrap;
}
.muted-note {
font-size: 11px;
color: #80929a;
}
.full-width {
width: 100%;
margin-top: 12px;
}
@media (max-width:760px) {
.group-hero {
align-items: flex-start;
flex-direction: column;
}
.hero-buttons {
width: 100%;
}
.hero-buttons .btn {
flex: 1;
}
}
@media (max-width:460px) {
.group-hero {
padding: 18px;
}
.hero-buttons {
flex-wrap: wrap;
}
.hero-buttons .btn {
flex: auto;
}
}
`;
export default function GroupDetailsPage() {
  const { groupId } = useParams();
  const app = useApp();
  const {
    groupData, user, setPage, setModal, setExpenseForm, downloadPdf, deleteExpense,
  } = app;
  const date = formatDate;

  useEffect(() => {
    const requestedId = Number(groupId);
    if (app.token && (!groupData || Number(groupData.group?.groupId) !== requestedId)) {
      app.loadGroup(requestedId);
    }
  }, [groupId, app.token, groupData, app.loadGroup]);

  if (!groupData || Number(groupData.group?.groupId) !== Number(groupId)) {
    return <div className="page-content" />;
  }

  return <div className="page-content">
  <style>{pageStyles}</style>
  <button className="back-link" onClick={() => setPage('dashboard')}>
    <ArrowLeft size={16} /> Back to dashboard</button>
  <section className="group-hero">
    <div>
      <span className="eyebrow">{groupData.group.category || 'SHARED EXPENSES'}</span>
      <h1>{groupData.group.groupName}</h1>
      <p>{groupData.group.description || 'Track group expenses and settle balances clearly.'}</p>
    </div>
    <div className="hero-buttons">
      <button className="btn outline" onClick={() => setModal('invite')}>
        <UserPlus size={16} />Invite</button>
      <button className="btn primary" onClick={() => {
          setExpenseForm({
            title: '',
            amount: '',
            paidBy: String(user?.userId || ''),
            splitType: 'Equal',
            participants: (groupData.members || []).map(m => String(m.userId)),
            custom: {}
          });
          setModal('expense');
        }}>
        <Plus size={16} />Add expense</button>
      <button className="btn outline" onClick={downloadPdf}>
        <Download size={16} />PDF</button>
    </div>
  </section>
  <section className="stats-grid group-stats">
    <Stat icon={<Users />} value={groupData.members?.length || 0} label="Members" tone="blue" />
    <Stat icon={<Receipt />} value={groupData.expenses?.length || 0} label="Expenses" tone="gold" />
    <Stat icon={<ArrowUpRight />} value={money((groupData.balances || []).find(b => b.userId === user?.userId)?.balance || 0)} label="Your net balance" tone={(groupData.balances || []).find(b => b.userId === user?.userId)?.balance >= 0 ? 'green' : 'red'} />
    <Stat icon={<HandCoins />} value={groupData.transfers?.length || 0} label="Suggested payments" tone="blue" />
  </section>
  <div className="dashboard-grid group-grid">
    <section className="panel">
      <PanelHeading icon={<Receipt />} title="Expenses" action="Add expense" onAction={() => {
          setExpenseForm({
            title: '',
            amount: '',
            paidBy: String(user?.userId || ''),
            splitType: 'Equal',
            participants: (groupData.members || []).map(m => String(m.userId)),
            custom: {}
          });
          setModal('expense');
        }} />
      <div className="expense-list">{groupData.expenses?.length ? groupData.expenses.map(e => <div className="expense-row" key={e.expenseId}>
          <div className="expense-symbol">
            <Receipt size={18} />
          </div>
          <div className="expense-info">
            <strong>{e.title}</strong>
            <span>Paid by {e.paidByName} · {date(e.createdAt)} · {e.splitType === 'Unequal' ? 'Custom' : e.splitType} split</span>
            <small>{e.shares?.map(s => `${s.fullName}: ${money(s.shareAmount)}`).join(' · ')}</small>
          </div>
          <div className="expense-amount">
            <strong>{money(e.amount)}</strong>{e.createdBy === user?.userId && <button className="icon-button danger" title="Delete expense" onClick={() => deleteExpense(e.expenseId)}>
              <Trash2 size={15} />
            </button>}</div>
        </div>) : <Empty icon={<Receipt />} title="No expenses yet" text="Add the first expense for this group." action={<button className="btn primary small-btn" onClick={() => setModal('expense')}>
          <Plus size={15} />Add expense</button>} />}</div>
    </section>
    <section className="panel">
      <PanelHeading icon={<ArrowUpRight />} title="Balances" />
      <div className="balance-list">{groupData.balances?.map(m => <div className="balance-row" key={m.userId}>
          <div className="avatar pastel">{m.fullName.slice(0, 1).toUpperCase()}</div>
          <div className="balance-name">
            <strong>{m.fullName}{m.userId === user?.userId ? ' (you)' : ''}</strong>
            <span>{Math.abs(m.balance) < 0.01 ? 'Settled up' : m.balance > 0 ? 'Gets back' : 'Owes the group'}</span>
          </div>
          <b className={m.balance > 0.01 ? 'positive' : m.balance < -0.01 ? 'negative' : 'neutral'}>{m.balance > 0 ? '+' : m.balance < 0 ? '−' : ''}{money(Math.abs(m.balance))}</b>
        </div>)}</div>
      <div className="panel-subhead">
        <strong>Who pays whom</strong>
        <span>Fewer transfers</span>
      </div>
      <div className="transfer-list">{groupData.transfers?.length ? groupData.transfers.map((t, i) => <div className="transfer-row" key={i}>
          <div>
            <strong>{t.fromName}</strong>
            <span> pays </span>
            <strong>{t.toName}</strong>
          </div>
          <b>{money(t.amount)}</b>
        </div>) : <p className="muted-note">Everyone is settled up. Nice work!</p>}</div>
      <button className="btn outline full-width" onClick={() => setModal('settle')}>
        <HandCoins size={16} />Record settlement</button>
    </section>
    <section className="panel">
      <PanelHeading icon={<Users />} title="Group members" action="Invite member" onAction={() => setModal('invite')} />
      <div className="member-list">{groupData.members?.map(m => <div className="friend-row" key={m.userId}>
          <div className="avatar pastel">{m.fullName.slice(0, 1).toUpperCase()}</div>
          <div className="friend-info">
            <strong>{m.fullName}{m.userId === user?.userId ? ' (you)' : ''}</strong>
            <span>{m.email}</span>
          </div>
        </div>)}</div>
    </section>
    <section className="panel">
      <PanelHeading icon={<HandCoins />} title="Settlement history" />
      <div className="activity-list">{groupData.settlements?.length ? groupData.settlements.map(s => <div className="activity-row" key={s.settlementId}>
          <span className="activity-dot green-dot" />
          <div className="activity-copy">
            <strong>{s.fromName} paid {s.toName}</strong>
            <span>{s.note || 'Settlement'} · {date(s.createdAt)}</span>
          </div>
          <b>{money(s.amount)}</b>
        </div>) : <Empty icon={<HandCoins />} title="No settlements recorded" text="Recorded repayments will appear here." />}</div>
    </section>
  </div>
</div>;
}
