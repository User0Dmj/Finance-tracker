import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

export default function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('You have been signed out.');
    navigate('/login', { replace: true });
  }

  return (
    <header className="topbar">
      <Link to="/" className="brand" aria-label="Finance Tracker home">
        <span className="brand-mark">F</span>
        <span>fintrack<span className="brand-dot">.</span></span>
      </Link>
      <nav className="topbar-actions">
        <span className="topbar-caption">PERSONAL FINANCE</span>
        {token && <button className="button button-ghost button-small" onClick={handleLogout}>Sign out</button>}
      </nav>
    </header>
  );
}
