import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import Picture from '../components/Picture.jsx';
import { PageHead } from '../components/PageHero.jsx';
import { useSeo } from '../hooks/index.js';

export default function Historia() {
  useSeo({ title: 'A nossa história', description: 'A ideia por detrás da Brasa & Lenha: cozinha de fogo, hospitalidade e tempo bem passado.', path: '/historia' });
  return (
    <>
      <PageHead title={<>O fogo aproxima. <em>A mesa reúne.</em></>} trail={[['A nossa história']]} />
      <section className="section">
        <div className="wrap split">
          <div className="copy">
            <div className="eyebrow">O que nos inspira</div>
            <h2 className="t-title">Mais do que servir.<br /><em>Queremos receber.</em></h2>
            <p className="t-body">A Brasa &amp; Lenha nasce de uma ideia simples: a comida sabe melhor quando é preparada com cuidado e partilhada sem pressa. A brasa dá carácter, os ingredientes trazem frescura e cada mesa oferece espaço para criar memórias.</p>
            <p className="t-body">Esta página é uma base para contar a história real do restaurante. Acrescenta aqui a origem do projecto, as pessoas por detrás da cozinha e os valores que tornam a casa única.</p>
            <Link className="btn btn-primary" to="/menu">Descobrir o menu <Icon name="arrow" /></Link>
          </div>
          <div className="story-image"><Picture name="chef" alt="Chef a trabalhar na cozinha de fogo" /></div>
        </div>
      </section>
      <section className="quote-band"><blockquote>“Não é só o que chega ao prato. É tudo o que acontece à volta da mesa.”</blockquote><p>Brasa &amp; Lenha · Cozinha de fogo</p></section>
      <section className="section">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div className="copy"><div className="eyebrow">Os nossos princípios</div><h2 className="t-title">Simples, com <em>intenção.</em></h2><p className="t-body">O que queremos que se sinta em cada visita.</p></div>
          <div className="points">
            {[['01', 'Respeito pelo ingrediente', 'Escolhas conscientes e preparação cuidada.'], ['02', 'Hospitalidade genuína', 'Um acolhimento próximo, sem formalidades desnecessárias.'], ['03', 'Tempo bem passado', 'Um ambiente para desacelerar e conversar.'], ['04', 'Consistência', 'Pequenos detalhes que tornam a experiência memorável.']].map(([n, t, d]) => <div className="point" key={n}><div className="num">{n}</div><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>
    </>
  );
}
