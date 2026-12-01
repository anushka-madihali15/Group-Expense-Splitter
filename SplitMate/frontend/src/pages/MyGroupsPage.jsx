import { Users, Plus, ChevronRight } from 'lucide-react';
import { Empty } from '../components/UI.jsx';
import { useApp } from '../context/AppContext.jsx';
export default function MyGroupsPage() {
  const { filtered, search, iconFor, loadGroup, setModal } = useApp();

  return <div className="page-content">
  <section className="panel">
    <div className="panel-heading">
      <div className="panel-title-icon">
        <Users />
      </div>
      <h3>My Groups</h3>
      <button className="btn primary small-btn" onClick={() => setModal('group')}>
        <Plus size={15} />Create group</button>
    </div>
    <div className="group-list">{filtered.length ? filtered.map(g => <button className="group-row" key={g.groupId} onClick={() => loadGroup(g.groupId)}>
        <div className="group-icon">{iconFor(g.category)}</div>
        <div className="group-meta">
          <strong>{g.groupName}</strong>
          <span>{g.memberCount || 1} members · {g.category}</span>
        </div>
        <span className="row-open">
          <ChevronRight size={19} />
        </span>
      </button>) : <Empty icon={<Users />} title={search ? 'No matching groups' : 'No groups yet'} text="Create a group to start splitting expenses." action={<button className="btn primary small-btn" onClick={() => setModal('group')}>
        <Plus size={15} />Create group</button>} />}</div>
  </section>
</div>;
}
