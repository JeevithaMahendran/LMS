import { useApp } from '../context/AppContext';
const useAuth = () => {
  const { user, login, logout } = useApp();
  return { user, login, logout, isAuthenticated:!!user, isStudent:user?.role==='student', isInstructor:user?.role==='instructor', isAdmin:user?.role==='admin', hasRole:(r)=>user?.role===r };
};
export default useAuth;
