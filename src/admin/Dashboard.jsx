import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { useProducts, useSettings, useSpaces } from '../data/store.js';
import { waReady } from '../lib/whatsapp.js';

export default function Dashboard() {
  const products = useProducts(), spaces = useSpaces(), settings = useSettings();
  const off = products.filter(p => p.available === false).length;
  return (
    <>
      <div className="adm-title"><h1>Painel</h1></div>
      {!waReady(settings) && <Link className="notice is-error" style={{ display: 'block', marginBottom: 'var(--sp-4)' }} to="/admin/definicoes/contactos"><strong>Falta o WhatsApp.</strong> Sem ele, ninguém consegue enviar pedidos. Toca para configurar.</Link>}
      <div className="adm-actions">
        <Link className="btn btn-primary" to="/admin/cardapio/novo"><Icon name="utensils" /> Novo prato</Link>
        <Link className="btn btn-primary" to="/admin/cardapio/novo?area=vinhos"><Icon name="wine" /> Novo vinho</Link>
        <Link className="btn btn-ghost" to="/admin/espacos/novo"><Icon name="crown" /> Novo espaço</Link>
        <Link className="btn btn-ghost" to="/admin/cardapio"><Icon name="list" /> Ver cardápio</Link>
      </div>
      <div className="stat-row">
        <div className="stat"><strong>{products.length}</strong><span>Itens</span></div>
        <div className="stat"><strong>{off}</strong><span>Esgotados</span></div>
        <div className="stat"><strong>{spaces.filter(s => s.active).length}</strong><span>Espaços</span></div>
      </div>
      <p className="notice">As alterações ficam guardadas neste navegador. Para os clientes as verem é preciso ligar a um backend. Vê Definições → Cópias de segurança.</p>
    </>
  );
}
