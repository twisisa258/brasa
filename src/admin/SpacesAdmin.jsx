import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Picture from '../components/Picture.jsx';
import { SpaceBadges } from '../components/Cards.jsx';
import { useToast } from '../hooks/Providers.jsx';
import { useSpaces, writeData } from '../data/store.js';

export default function SpacesAdmin() {
  const spaces = useSpaces();
  const toast = useToast();
  const toggle = s => { const r = writeData('spaces', spaces.map(x => (x.id === s.id ? { ...x, active: !x.active } : x))); toast(r.ok ? (s.active ? `${s.name}: escondido` : `${s.name}: visível`) : 'Não foi possível guardar.', r.ok ? 'ok' : 'error'); };
  return (
    <>
      <div className="adm-title"><h1>Espaços</h1></div>
      {spaces.length === 0 ? <div className="empty"><h3>Ainda não há espaços.</h3><p>Cria o salão, a sala VIP, o wine bar…</p></div> : (
        <div className="adm-list">
          {spaces.map(s => (
            <div key={s.id} className={`adm-row ${s.active ? '' : 'is-off'}`}>
              <Link className="adm-row-main" to={`/admin/espacos/${s.id}`} aria-label={`Editar ${s.name}`}>
                <Picture name={s.image} alt="" widths={[480]} sizes="56px" width={56} height={56} />
                <span><strong>{s.name}</strong><small>Até {s.capacity} pessoas{s.active ? '' : ' · escondido'}</small></span>
                <Icon name="chevron" />
              </Link>
              <button type="button" role="switch" className="switch" aria-checked={s.active} aria-label={`${s.name} visível no site`} onClick={() => toggle(s)} />
            </div>
          ))}
        </div>
      )}
      <Link className="btn btn-primary fab" to="/admin/espacos/novo"><Icon name="plus" /> Novo espaço</Link>
    </>
  );
}
