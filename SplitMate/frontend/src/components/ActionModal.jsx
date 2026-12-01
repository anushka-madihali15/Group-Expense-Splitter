import { Send } from 'lucide-react';
const pageStyles = `
.modal-backdrop {
position: fixed;
inset: 0;
background: #092f3e70;
z-index: 500;
display: grid;
place-items: center;
padding: 18px;
overflow-y: auto;
}
.modal-card {
width: min(510px,100%);
max-height: min(90vh,850px);
overflow-y: auto;
border-radius: 17px;
background: #fff;
border: 1px solid #e0eaec;
box-shadow: 0 25px 90px #001c2b35;
padding: 24px;
}
.modal-heading {
display: flex;
align-items: flex-start;
justify-content: space-between;
margin-bottom: 21px;
}
.modal-heading h2 {
font: 800 21px Manrope;
margin: 5px 0 0;
letter-spacing: -.5px;
color: var(--navy);
}
.icon-button {
width: 31px;
height: 31px;
display: grid;
place-items: center;
border: 1px solid #e0e9eb;
border-radius: 8px;
background: #fff;
color: #58737d;
font-size: 22px;
line-height: 1;
}
.icon-button.danger {
border: 0;
color: #c84949;
}
.icon-button.danger:hover {
background: #fff0ed;
}
.optional {
font-size: 10px;
color: #8798a0;
font-weight: 400;
}
.modal-description {
font-size: 12px;
line-height: 1.6;
color: #71858e;
margin: -5px 0 0;
}
.field-label {
font-size: 12px;
font-weight: 700;
color: #365461;
margin-bottom: -7px;
}
.participant-box {
border: 1px solid #e1ebed;
border-radius: 10px;
padding: 4px 11px;
max-height: 170px;
overflow-y: auto;
}
.participant-row {
display: flex;
align-items: center;
justify-content: space-between;
gap: 12px;
padding: 9px 0;
border-bottom: 1px solid #eff3f4;
}
.participant-row:last-child {
border-bottom: 0;
}
.check-label {
display: flex;
align-items: center;
gap: 9px;
font-size: 12px;
color: #244553;
}
.check-label input {
accent-color: #087f8c;
width: 15px;
height: 15px;
}
.custom-share {
width: 105px !important;
min-height: 32px !important;
padding: 6px 8px !important;
}
.form-hint {
font-size: 11px;
color: #8b6d20;
margin: -5px 0 0;
}
@media (max-width:460px) {
.modal-card {
padding: 19px;
}
}
`;
export default function ActionModal({
  modal,
  setModal,
  busy,
  groupForm,
  setGroupForm,
  createGroup,
  expenseForm,
  setExpenseForm,
  groupData,
  changeParticipants,
  createExpense,
  inviteEmail,
  setInviteEmail,
  invite,
  settleForm,
  setSettleForm,
  settle
}) {
  if (!modal) return null;
  return <div className="modal-backdrop" onMouseDown={e => {
    if (e.target === e.currentTarget) setModal('');
  }}>
  <style>{pageStyles}</style>
  <section className="modal-card">
    <div className="modal-heading">
      <div>
        <span className="eyebrow">SPLITMATE</span>
        <h2>{modal === 'group' ? 'Create a group' : modal === 'expense' ? 'Add an expense' : modal === 'invite' ? 'Invite a member' : 'Record a settlement'}</h2>
      </div>
      <button className="icon-button" onClick={() => setModal('')} aria-label="Close">×</button>
    </div>
    {modal === 'group' && <form className="stack-form" onSubmit={createGroup}>
      <label>Group name<input required minLength="2" maxLength="100" placeholder="e.g. Goa Trip" value={groupForm.groupName} onChange={e => setGroupForm({
            ...groupForm,
            groupName: e.target.value
          })} />
        </label>
        <label>Category<select value={groupForm.category} onChange={e => setGroupForm({
            ...groupForm,
            category: e.target.value
          })}>
            <option>Other</option>
            <option>Travel</option>
            <option>Trip</option>
            <option>Home</option>
            <option>Food</option>
          </select>
        </label>
        <label>Description <span className="optional">Optional</span>
          <textarea rows="3" maxLength="500" placeholder="What is this group for?" value={groupForm.description} onChange={e => setGroupForm({
            ...groupForm,
            description: e.target.value
          })} />
          </label>
          <button className="btn primary full" disabled={busy}>{busy ? 'Creating…' : 'Create group'}</button>
        </form>}
        {modal === 'expense' && groupData && <form className="stack-form" onSubmit={createExpense}>
          <label>Expense title<input required minLength="2" maxLength="150" placeholder="e.g. Dinner" value={expenseForm.title} onChange={e => setExpenseForm({
            ...expenseForm,
            title: e.target.value
          })} />
            </label>
            <label>Total amount (₹)<input required type="number" min="0.01" step="0.01" value={expenseForm.amount} onChange={e => setExpenseForm({
            ...expenseForm,
            amount: e.target.value
          })} placeholder="900.00" />
              </label>
              <label>Paid by<select required value={expenseForm.paidBy} onChange={e => setExpenseForm({
            ...expenseForm,
            paidBy: e.target.value
          })}>
                  <option value="">Select payer</option>{groupData.members.map(m => <option key={m.userId} value={m.userId}>{m.fullName}</option>)}</select>
              </label>
              <label>Split type<select value={expenseForm.splitType} onChange={e => setExpenseForm({
            ...expenseForm,
            splitType: e.target.value
          })}>
                  <option value="Equal">Equal split</option>
                  <option value="Custom">Custom amounts</option>
                </select>
              </label>
              <div className="field-label">Who shares this expense?</div>
              <div className="participant-box">{groupData.members.map(m => <div className="participant-row" key={m.userId}>
                  <label className="check-label">
                    <input type="checkbox" checked={expenseForm.participants.includes(String(m.userId))} onChange={e => changeParticipants(m.userId, e.target.checked)} />
                      <span>{m.fullName}</span>
                    </label>{expenseForm.splitType === 'Custom' && expenseForm.participants.includes(String(m.userId)) && <input className="custom-share" type="number" min="0" step="0.01" required value={expenseForm.custom[m.userId] ?? ''} placeholder="₹ amount" onChange={e => setExpenseForm({
              ...expenseForm,
              custom: {
                ...expenseForm.custom,
                [m.userId]: e.target.value
              }
            })} />}</div>)}</div>{expenseForm.splitType === 'Custom' && <p className="form-hint">Custom amounts must add up exactly to the total amount.</p>}<button className="btn primary full" disabled={busy}>{busy ? 'Saving…' : 'Save expense'}</button>
                </form>}
                {modal === 'invite' && <form className="stack-form" onSubmit={invite}>
                  <p className="modal-description">The invitation is sent to this registered user. They join only after accepting. Email delivery requires SMTP settings in the backend.</p>
                  <label>Email address<input required type="email" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)} placeholder="friend@example.com" />
                    </label>
                    <button className="btn primary full" disabled={busy}>
                      <Send size={16} />Send invitation</button>
                  </form>}
                  {modal === 'settle' && groupData && <form className="stack-form" onSubmit={settle}>
                    <label>Who paid? (debtor)<select required value={settleForm.fromUserId} onChange={e => setSettleForm({
            ...settleForm,
            fromUserId: e.target.value
          })}>
                        <option value="">Select person who paid</option>{groupData.members.map(m => <option key={m.userId} value={m.userId}>{m.fullName}</option>)}</select>
                    </label>
                    <label>Who received the payment?<select required value={settleForm.toUserId} onChange={e => setSettleForm({
            ...settleForm,
            toUserId: e.target.value
          })}>
                        <option value="">Select recipient</option>{groupData.members.filter(m => String(m.userId) !== settleForm.fromUserId).map(m => <option key={m.userId} value={m.userId}>{m.fullName}</option>)}</select>
                    </label>
                    <label>Amount (₹)<input required type="number" min="0.01" step="0.01" value={settleForm.amount} onChange={e => setSettleForm({
            ...settleForm,
            amount: e.target.value
          })} />
                      </label>
                      <label>Note <span className="optional">Optional</span>
                        <input maxLength="255" value={settleForm.note} onChange={e => setSettleForm({
            ...settleForm,
            note: e.target.value
          })} placeholder="e.g. Paid back for dinner" />
                        </label>
                        <button className="btn primary full" disabled={busy}>Record payment</button>
                      </form>}
                    </section>
                  </div>;
}
