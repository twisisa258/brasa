import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { PageHead } from '../components/PageHero.jsx';
import { useSeo } from '../hooks/index.js';

export default function NotFound({ what = 'A página que procuras não existe ou mudou de sítio.' }) {
  useSeo({ title: 'Página não encontrada', noindex: true });
  return (
    <div className="wrap" style={{ minHeight: '50vh' }}>
      <PageHead title={<>Isto não está <em>no menu.</em></>}>{what}</PageHead>
      <div className="cluster" style={{ marginTop: 'var(--sp-4)' }}>
        <Link className="btn btn-primary" to="/menu"><Icon name="utensils" /> Ver o menu</Link>
        <Link className="btn btn-ghost" to="/">Início</Link>
      </div>
    </div>
  );
}
