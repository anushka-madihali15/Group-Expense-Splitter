import { Navigate, Route, Routes } from 'react-router-dom';
import AuthPage from './pages/AuthPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import MyGroupsPage from './pages/MyGroupsPage.jsx';
import FriendsPage from './pages/FriendsPage.jsx';
import InvitationsPage from './pages/InvitationsPage.jsx';
import GroupDetailsPage from './pages/GroupDetailsPage.jsx';
import AuthenticatedLayout from './components/AuthenticatedLayout.jsx';
import HomePage from './pages/HomePage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route element={<AuthenticatedLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/groups" element={<MyGroupsPage />} />
        <Route path="/friends" element={<FriendsPage />} />
        <Route path="/invitations" element={<InvitationsPage />} />
        <Route path="/groups/:groupId" element={<GroupDetailsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
