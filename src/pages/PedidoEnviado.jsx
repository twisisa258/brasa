import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Wizard from '../components/Wizard.jsx';
import { useCart } from '../hooks/Providers.jsx';
import { useSeo } from '../hooks/index.js';
import { money, safeGet } from '../lib/format.js';

export default function PedidoEnviado() {
  useSeo({ title: 'Pedido preparado', noindex: true, path: '/pedido-enviado' });
  const o = safeGet('brasa:lastOrder', null);
  const { replace } = useCart();
  const navigate = useNavigate();
  if (!o) {
    return <Wizard title="Pedido" steps={['Enviado']} step={0} footer={<Link className="btn btn-primary btn-block" to="/menu">Escolher pratos <Icon name="arrow" /></Link>}><div className="done"><h2 className="t-sub">Não há nenhum pedido recente</h2></div></Wizard>;
  }
  return (
    <Wizard title="Pedido" steps={['Enviado']} step={0} closeTo="/"
      footer={<>
        <a className="btn btn-primary" href={o.url} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" /> Abrir o WhatsApp</a>
        <div className="actions two"><button type="button" className="btn btn-ghost" onClick={() => { replace(o.cart || []); navigate('/pedido'); }}>Editar pedido</button><Link className="btn btn-ghost" to="/menu">Novo pedido</Link></div>
      </>}>
      <div className="done">
        <span className="big"><Icon name="done" /></span>
        <h2 className="t-sub">Falta só enviar no WhatsApp</h2>
        <p className="t-body">Toca em <strong>Abrir o WhatsApp</strong> e carrega em <strong>Enviar</strong>. O pedido só chega ao restaurante depois disso.</p>
        <p className="ref">{o.ref}</p>
        <p className="t-small">{o.lines.reduce((s, l) => s + l.qty, 0)} artigos · {o.whenLabel} · total {money(o.total)}{o.feeUnknown ? ' + entrega' : ''}</p>
      </div>
    </Wizard>
  );
}
