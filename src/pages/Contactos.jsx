import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { PageHead } from '../components/PageHero.jsx';
import { useSettings } from '../data/store.js';
import { useMinuteTick, useSeo } from '../hooks/index.js';
import { groupedHours, openStatus, statusText } from '../lib/hours.js';
import { waLink, waReady } from '../lib/whatsapp.js';

/* Contactos directos: tocar e falar. Sem texto a mais. */
export default function Contactos() {
  useSeo({ title: 'Contactos', description: 'Morada, horário, telefone e WhatsApp da Brasa & Lenha.', path: '/contactos' });
  const settings = useSettings();
  const now = useMinuteTick();
  const st = openStatus(settings, now);
  const S = settings.social;
  const tel = settings.phoneDisplay ? `tel:${settings.phoneDisplay.replace(/[^\d+]/g, '')}` : null;
  return (
    <>
      <PageHead title="Contactos"><span className={`status-pill ${st.open ? 'is-open' : ''}`}>{statusText(st)}</span></PageHead>
      <section className="compact-section">
        <div className="wrap stack">
          <div className="action-grid">
            {waReady(settings) && <a className="btn btn-primary" href={waLink(settings)} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" /> WhatsApp</a>}
            {tel && <a className="btn btn-ghost" href={tel}><Icon name="phone" /> Ligar</a>}
            {S.maps && <a className="btn btn-ghost" href={S.maps} target="_blank" rel="noopener noreferrer"><Icon name="pin" /> Como chegar</a>}
            <Link className="btn btn-ghost" to="/reservas"><Icon name="calendar" /> Reservar mesa</Link>
          </div>
          {!waReady(settings) && !tel && <div className="notice is-warn">Os contactos ainda não foram configurados. O dono define-os em Área do dono → Definições.</div>}
          <div className="info-card"><h2><Icon name="pin" /> Morada</h2><p>{settings.address || 'Morada por definir.'}</p></div>
          <div className="info-card"><h2><Icon name="clock" /> Horário</h2><p>{groupedHours(settings).map(l => <span key={l} style={{ display: 'block' }}>{l}</span>)}</p></div>
          {(S.instagram || S.facebook) && <div className="info-card"><h2><Icon name="instagram" /> Redes</h2><p>{S.instagram && <a className="text-link" href={S.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}{S.instagram && S.facebook && ' · '}{S.facebook && <a className="text-link" href={S.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>}</p></div>}
        </div>
      </section>
    </>
  );
}
