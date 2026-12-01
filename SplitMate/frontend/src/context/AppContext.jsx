import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { House, Plane, Utensils, Users } from 'lucide-react';

const AppContext = createContext(null);
const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const money = (amount) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
}).format(Number(amount || 0));

export const formatDate = (value) => value
  ? new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  : '';

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

export function AppProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(getStoredUser);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [groups, setGroups] = useState([]);
  const [friends, setFriends] = useState([]);
  const [summary, setSummary] = useState({ totalBalance: 0, pendingInvitations: 0, recentActivity: [] });
  const [invitations, setInvitations] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [groupData, setGroupData] = useState(null);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState('');
  const [auth, setAuth] = useState({ fullName: '', email: '', password: '' });
  const [groupForm, setGroupForm] = useState({ groupName: '', category: 'Other', description: '' });
  const [expenseForm, setExpenseForm] = useState({ title: '', amount: '', paidBy: '', splitType: 'Equal', participants: [], custom: {} });
  const [inviteEmail, setInviteEmail] = useState('');
  const [settleForm, setSettleForm] = useState({ fromUserId: '', toUserId: '', amount: '', note: '' });

  const page = useMemo(() => {
    const path = location.pathname;
    if (path === '/register') return 'register';
    if (path === '/login' || path === '/') return 'login';
    if (path === '/groups') return 'groups';
    if (path === '/friends') return 'friends';
    if (path === '/invitations') return 'invitations';
    if (/^\/groups\/\d+\/?$/.test(path)) return 'group';
    return 'dashboard';
  }, [location.pathname]);

  const setPage = useCallback((nextPage) => {
    const paths = {
      login: '/login',
      register: '/register',
      dashboard: '/dashboard',
      groups: '/groups',
      friends: '/friends',
      invitations: '/invitations',
    };
    if (nextPage === 'group' && selectedGroup) {
      navigate(`/groups/${selectedGroup}`);
      return;
    }
    navigate(paths[nextPage] || '/dashboard');
  }, [navigate, selectedGroup]);

  const flash = useCallback((type, text) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 4500);
  }, []);

  const request = useCallback(async (path, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    };
    const response = await fetch(`${API}${path}`, { ...options, headers });
    const contentType = response.headers.get('content-type') || '';

    if (!response.ok) {
      let data = {};
      try {
        data = contentType.includes('json')
          ? await response.json()
          : { message: 'Request failed.' };
      } catch {
        data = {};
      }
      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken('');
        setUser(null);
        navigate('/login');
      }
      throw new Error(data.message || 'Request failed.');
    }

    if (contentType.includes('application/pdf')) return response.blob();
    return response.status === 204 ? {} : response.json();
  }, [token, navigate]);

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setBusy(true);
    try {
      const [summaryData, groupDataResponse, invitationData, friendData] = await Promise.all([
        request('/groups/dashboard/summary'),
        request('/groups'),
        request('/groups/invitations/mine'),
        request('/groups/friends'),
      ]);
      setSummary(summaryData);
      setGroups(groupDataResponse.groups || []);
      setInvitations(invitationData.invitations || []);
      setFriends(friendData.friends || []);
    } catch (error) {
      flash('error', error.message);
    } finally {
      setBusy(false);
    }
  }, [token, request, flash]);

  const loadGroup = useCallback(async (groupId) => {
    setBusy(true);
    try {
      const [details, balances] = await Promise.all([
        request(`/groups/${groupId}`),
        request(`/groups/${groupId}/balances`),
      ]);
      setGroupData({ ...details, ...balances });
      setSelectedGroup(Number(groupId));
      setModal('');
      navigate(`/groups/${groupId}`);
    } catch (error) {
      flash('error', error.message);
    } finally {
      setBusy(false);
    }
  }, [request, navigate, flash]);

  useEffect(() => {
    if (location.pathname === '/') {
      if (token) {
        navigate('/dashboard', { replace: true });
      }
      return;
    }
    const isAuthPage = ['login', 'register'].includes(page);
    if (!token && !isAuthPage) {
      navigate('/login', { replace: true });
      return;
    }
    if (token && isAuthPage) {
      navigate('/dashboard', { replace: true });
      return;
    }
    if (token && ['dashboard', 'groups', 'friends', 'invitations'].includes(page)) {
      loadDashboard();
    }
  }, [token, page, location.pathname, navigate, loadDashboard]);


  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setToken('');
    setUser(null);
    setGroupData(null);
    setSelectedGroup(null);

    navigate('/');

    flash('success', 'You have been logged out.');
  }, [navigate, flash]);


  const submitAuth = useCallback(async (event, authPage = page) => {
    event.preventDefault();
    setBusy(true);
    try {
      const endpoint = authPage === 'register' ? '/auth/register' : '/auth/login';
      const data = await request(endpoint, { method: 'POST', body: JSON.stringify(auth) });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      navigate('/dashboard');
      flash('success', data.message);
    } catch (error) {
      flash('error', error.message);
    } finally {
      setBusy(false);
    }
  }, [page, request, auth, navigate, flash]);

  const createGroup = useCallback(async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await request('/groups', { method: 'POST', body: JSON.stringify(groupForm) });
      setGroupForm({ groupName: '', category: 'Other', description: '' });
      setModal('');
      flash('success', 'Group created successfully.');
      await loadDashboard();
    } catch (error) {
      flash('error', error.message);
    } finally {
      setBusy(false);
    }
  }, [request, groupForm, flash, loadDashboard]);

  const createExpense = useCallback(async (event) => {
    event.preventDefault();
    if (!expenseForm.participants.length) {
      flash('error', 'Choose at least one person to share this expense.');
      return;
    }
    setBusy(true);
    try {
      const shares = expenseForm.participants.map((id) => ({
        userId: Number(id),
        ...(expenseForm.splitType === 'Custom' ? { shareAmount: Number(expenseForm.custom[id] || 0) } : {}),
      }));
      await request(`/groups/${selectedGroup}/expenses`, {
        method: 'POST',
        body: JSON.stringify({
          title: expenseForm.title,
          amount: Number(expenseForm.amount),
          paidBy: Number(expenseForm.paidBy),
          splitType: expenseForm.splitType,
          shares,
        }),
      });
      setModal('');
      flash('success', 'Expense and shares saved.');
      await loadGroup(selectedGroup);
      await loadDashboard();
    } catch (error) {
      flash('error', error.message);
    } finally {
      setBusy(false);
    }
  }, [expenseForm, selectedGroup, request, flash, loadGroup, loadDashboard]);

  const invite = useCallback(async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const data = await request(`/groups/${selectedGroup}/invitations`, {
        method: 'POST',
        body: JSON.stringify({ email: inviteEmail }),
      });
      setInviteEmail('');
      setModal('');
      flash(data.email?.sent ? 'success' : 'info', data.email?.sent ? data.message : `${data.message} ${data.email?.reason || ''}`);
      await loadGroup(selectedGroup);
      await loadDashboard();
    } catch (error) {
      flash('error', error.message);
    } finally {
      setBusy(false);
    }
  }, [request, selectedGroup, inviteEmail, flash, loadGroup, loadDashboard]);

  const inviteFriend = useCallback((friend, groupId) => {
    setSelectedGroup(Number(groupId));
    setInviteEmail(friend.email);
    setModal('invite');
  }, []);

  const deleteExpense = useCallback(async (expenseId) => {
    if (!window.confirm('Delete this expense? This cannot be undone.')) return;
    try {
      await request(`/groups/${selectedGroup}/expenses/${expenseId}`, { method: 'DELETE' });
      flash('success', 'Expense deleted.');
      await loadGroup(selectedGroup);
      await loadDashboard();
    } catch (error) {
      flash('error', error.message);
    }
  }, [request, selectedGroup, flash, loadGroup, loadDashboard]);

  const settle = useCallback(async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await request(`/groups/${selectedGroup}/settlements`, {
        method: 'POST',
        body: JSON.stringify({
          ...settleForm,
          fromUserId: Number(settleForm.fromUserId),
          toUserId: Number(settleForm.toUserId),
          amount: Number(settleForm.amount),
        }),
      });
      setModal('');
      setSettleForm({ fromUserId: '', toUserId: '', amount: '', note: '' });
      flash('success', 'Settlement recorded.');
      await loadGroup(selectedGroup);
      await loadDashboard();
    } catch (error) {
      flash('error', error.message);
    } finally {
      setBusy(false);
    }
  }, [request, selectedGroup, settleForm, flash, loadGroup, loadDashboard]);

  const respondInvite = useCallback(async (invitationId, action) => {
    try {
      await request(`/groups/invitations/${invitationId}/respond`, {
        method: 'POST',
        body: JSON.stringify({ action }),
      });
      flash('success', action === 'accept' ? 'Invitation accepted.' : 'Invitation rejected.');
      await loadDashboard();
    } catch (error) {
      flash('error', error.message);
    }
  }, [request, flash, loadDashboard]);

  const downloadPdf = useCallback(async () => {
    try {
      const blob = await request(`/groups/${selectedGroup}/report.pdf`);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `group-${selectedGroup}-summary.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      flash('error', error.message);
    }
  }, [request, selectedGroup, flash]);

  const filtered = useMemo(() => groups.filter((group) =>
    `${group.groupName} ${group.category}`.toLowerCase().includes(search.toLowerCase())
  ), [groups, search]);

  const changeParticipants = useCallback((id, checked) => {
    setExpenseForm((current) => ({
      ...current,
      participants: checked
        ? [...current.participants, String(id)]
        : current.participants.filter((participantId) => participantId !== String(id)),
    }));
  }, []);

  const iconFor = useCallback((category) => {
    if (category === 'Travel' || category === 'Trip') return <Plane size={18} />;
    if (category === 'Home') return <House size={18} />;
    if (category === 'Food') return <Utensils size={18} />;
    return <Users size={18} />;
  }, []);

  const value = {
    page, token, user, busy, notice, groups, friends, summary, invitations,
    selectedGroup, groupData, search, setSearch, modal, setModal, auth, setAuth,
    groupForm, setGroupForm, expenseForm, setExpenseForm, inviteEmail, setInviteEmail,
    settleForm, setSettleForm, setToken, setUser, setNotice, setPage, flash, request,
    loadDashboard, loadGroup, logout, submitAuth, createGroup, createExpense, invite,
    inviteFriend, deleteExpense, settle, respondInvite, downloadPdf, filtered,
    changeParticipants, iconFor,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider.');
  return context;
}
