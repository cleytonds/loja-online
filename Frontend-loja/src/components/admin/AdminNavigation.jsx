import { useEffect, useState } from 'react';
import {
  FiArchive,
  FiBarChart2,
  FiClock,
  FiExternalLink,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiPackage,
  FiPlusCircle,
  FiRefreshCw,
  FiX,
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import logoDayaneLima from '../../assets/logo-dayane-lima-header.png';

const items = [
  { id: 'produtos', label: 'Produtos', icon: FiGrid },
  { id: 'criar', label: 'Adicionar Produto', icon: FiPlusCircle },
  { id: 'vendas', label: 'Vendas', icon: FiBarChart2 },
  { id: 'estoque', label: 'Estoque', icon: FiArchive },
  { id: 'pedidos', label: 'Pedidos', icon: FiPackage },
  { id: 'historico', label: 'Histórico de pedidos', icon: FiClock },
  { id: 'reconciliacoes', label: 'Reconciliações', icon: FiRefreshCw },
];

export default function AdminNavigation({ active, onSelect, onLogout }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  function select(id) {
    onSelect(id);
    setOpen(false);
  }

  function viewStore() {
    setOpen(false);
    navigate('/');
  }

  function logout() {
    setOpen(false);
    onLogout();
  }

  const navigation = (
    <>
      <div className="admin-brand">
        <img src={logoDayaneLima} alt="Dayane Lima Moda Feminina" />
        <span>Painel administrativo</span>
      </div>
      <nav className="admin-navigation" aria-label="Navegação administrativa">
        {items.map(({ id, label, icon: Icon }) => (
          <button
            type="button"
            key={id}
            className={active === id ? 'active' : ''}
            aria-current={active === id ? 'page' : undefined}
            onClick={() => select(id)}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="admin-navigation-secondary">
        <button type="button" onClick={viewStore}>
          <FiExternalLink aria-hidden="true" />
          <span>Ver minha loja</span>
        </button>
        <button type="button" onClick={logout}>
          <FiLogOut aria-hidden="true" />
          <span>Sair</span>
        </button>
      </div>
    </>
  );

  return (
    <>
      <header className="admin-mobile-header">
        <img src={logoDayaneLima} alt="Dayane Lima Moda Feminina" />
        <button
          type="button"
          className="admin-menu-toggle"
          aria-label={open ? 'Fechar menu administrativo' : 'Abrir menu administrativo'}
          aria-expanded={open}
          aria-controls="admin-mobile-menu"
          onClick={() => setOpen((current) => !current)}
        >
          {open ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
        </button>
      </header>
      <aside className="admin-sidebar">{navigation}</aside>
      {open && (
        <div className="admin-mobile-menu-layer">
          <button
            type="button"
            className="admin-menu-backdrop"
            aria-label="Fechar menu administrativo"
            onClick={() => setOpen(false)}
          />
          <aside id="admin-mobile-menu" className="admin-mobile-menu">
            {navigation}
          </aside>
        </div>
      )}
    </>
  );
}
