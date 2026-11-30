import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { PageHead } from '../components/PageHero.jsx';
import LongList from '../components/LongList.jsx';
import { SpaceCard } from '../components/Cards.jsx';
import { useSpaces } from '../data/store.js';
import { useSeo } from '../hooks/index.js';

const FILTERS = [['todos', 'Todos', 'grid'], ['vip', 'VIP', 'crown'], ['vinhos', 'Só vinhos', 'wine'], ['comidas', 'Só comidas', 'utensils']];

export default function Espacos() {
  useSeo({ title: 'Espaços', description: 'Salão, sala VIP, wine bar (só vinhos) e mesa do chef (só comidas). Escolhe o lugar ideal.', path: '/espacos' });
  const spaces = useSpaces().filter(s => s.active);
  const [filter, setFilter] = useState('todos');
  const list = spaces.filter(s => filter === 'todos' || (filter === 'vip' ? s.vip : s.serves === filter));
  return (
    <>
      <PageHead title={<>Escolhe o teu <em>lugar</em></>}>Salão, sala VIP, só vinhos ou só comidas.</PageHead>
      <section className="compact-section">
        <div className="wrap">
          <div className="chips" role="group" aria-label="Filtrar espaços" style={{ marginBottom: 'var(--sp-5)' }}>
            {FILTERS.map(([id, label, icon]) => <button key={id} type="button" className="chip" aria-pressed={filter === id} onClick={() => setFilter(id)}><Icon name={icon} /> {label}</button>)}
          </div>
          <LongList items={list} pageSize={9} noun="espaços" renderItem={s => <SpaceCard key={s.id} space={s} />} empty={<div className="empty"><h3>Sem espaços nesta categoria.</h3><p>Experimenta outro filtro.</p></div>} />
        </div>
      </section>
    </>
  );
}
