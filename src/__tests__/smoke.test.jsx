import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { Providers } from '../hooks/Providers.jsx';
import { DEFAULTS, resetData, writeData } from '../data/store.js';

const go = (path) => render(<MemoryRouter initialEntries={[path]}><Providers><App /></Providers></MemoryRouter>);
const type = (label, value) => fireEvent.change(typeof label === 'object' && !(label instanceof RegExp) ? label : screen.getByLabelText(label), { target: { value } });
const click = (name) => fireEvent.click(screen.getByRole('button', { name }));
const WA = { whatsapp: '258841234567' };

beforeEach(() => { cleanup(); localStorage.clear(); sessionStorage.clear(); Object.keys(DEFAULTS).forEach(resetData); window.open = vi.fn(); });

describe('rotas públicas', () => {
  const routes = [['/', /Faz o teu pedido/], ['/menu', /Toca em Adicionar/], ['/prato/1', /Picanha na brasa/], ['/espacos', /Escolhe o teu/], ['/reservas', /Onde queres sentar-te/], ['/contactos', /Morada/], ['/historia', /O fogo aproxima/], ['/pedido', /Ainda não escolheste nada/], ['/carrinho', /Ainda não escolheste nada/], ['/pedido-enviado', /Não há nenhum pedido recente/], ['/nao-existe', /Isto não está/]];
  for (const [path, re] of routes) it(`renderiza ${path}`, async () => { go(path); expect((await screen.findAllByText(re)).length).toBeGreaterThan(0); });

  it('prato inexistente → 404', async () => { go('/prato/xyz'); expect(await screen.findByText(/Este prato não existe/)).toBeTruthy(); });

  it('menu filtra vinhos', async () => {
    go('/menu?area=vinhos');
    expect(await screen.findByText(/Tinto da casa/)).toBeTruthy();
    expect(screen.queryByText('Picanha na brasa')).toBeNull();
  });

  it('adicionar: o botão vira quantidade e aparece a barra "Ver pedido"', async () => {
    go('/menu');
    fireEvent.click((await screen.findAllByRole('button', { name: /Adicionar Picanha/ }))[0]);
    expect(await screen.findByRole('group', { name: /Quantidade de Picanha/ })).toBeTruthy();
    expect(screen.getByLabelText(/Ver pedido: 1 artigos/)).toBeTruthy();
  });
});

describe('pedido em 3 passos', () => {
  it('só envia com WhatsApp configurado e abre o WhatsApp', async () => {
    localStorage.setItem('brasa:cart', JSON.stringify([{ id: '1', qty: 2 }]));
    writeData('settings', WA);
    go('/pedido');
    expect(await screen.findByText('Confirma o teu pedido')).toBeTruthy();
    click(/Continuar/);
    expect(await screen.findByText('Como queres receber?')).toBeTruthy();
    click(/Continuar/);
    expect(await screen.findByText('Quase pronto')).toBeTruthy();
    click(/Enviar pelo WhatsApp/);                       // faltam dados
    expect(await screen.findByText('Indica o teu nome.')).toBeTruthy();
    expect(window.open).not.toHaveBeenCalled();
    type('O teu nome', 'Ana'); type('Telefone', '841234567');
    click(/Enviar pelo WhatsApp/);
    await waitFor(() => expect(window.open).toHaveBeenCalledTimes(1));
    expect(String(window.open.mock.calls[0][0])).toContain('wa.me/258841234567');
    expect(await screen.findByText(/Falta só enviar no WhatsApp/)).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('brasa:cart'))).toEqual([]);
  });

  it('sem WhatsApp configurado explica o problema e não abre nada', async () => {
    localStorage.setItem('brasa:cart', JSON.stringify([{ id: '1', qty: 1 }]));
    go('/pedido?passo=3');
    type('O teu nome', 'Ana'); type('Telefone', '841234567');
    click(/Enviar pelo WhatsApp/);
    expect(await screen.findByText(/ainda não configurou o WhatsApp/)).toBeTruthy();
    expect(window.open).not.toHaveBeenCalled();
  });

  it('entrega exige zona e morada', async () => {
    localStorage.setItem('brasa:cart', JSON.stringify([{ id: '1', qty: 3 }]));
    go('/pedido?passo=2');
    fireEvent.click(await screen.findByLabelText(/Entrega/));
    click(/Continuar/);
    expect(await screen.findByText('Escolhe a zona de entrega.')).toBeTruthy();
    expect(screen.getByText('Indica a morada de entrega.')).toBeTruthy();
  });
});

describe('reserva em 3 passos', () => {
  it('escolhe espaço, dia, hora, dados e abre o WhatsApp', async () => {
    writeData('settings', WA);
    go('/reservas');
    fireEvent.click(await screen.findByLabelText(/Sala VIP/));
    click(/Continuar/);
    expect(await screen.findByText('Quando?')).toBeTruthy();
    click(/Continuar/);
    expect(await screen.findByText('Escolhe o dia.')).toBeTruthy();
    const day = within(screen.getByRole('group', { name: 'Dia' })).getAllByRole('button').find(b => !b.disabled);
    fireEvent.click(day);
    const time = within(screen.getByRole('group', { name: 'Hora' })).getAllByRole('button')[0];
    fireEvent.click(time);
    click(/Continuar/);
    expect(await screen.findByText('Quase pronto')).toBeTruthy();
    expect(screen.getByText(/Espaço VIP/)).toBeTruthy();
    type('O teu nome', 'Rui'); type('Telefone', '841234567');
    click(/Enviar pelo WhatsApp/);
    await waitFor(() => expect(window.open).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/Falta só enviar no WhatsApp/)).toBeTruthy();
  });

  it('espaço só de vinhos aparece com a etiqueta certa', async () => {
    go('/reservas');
    expect(await screen.findByText(/Só vinhos · até 16 pessoas/)).toBeTruthy();
  });
});

describe('área do dono', () => {
  const login = () => sessionStorage.setItem('brasa:admin', 'true');
  it('pede PIN e rejeita PIN errado', async () => {
    go('/admin');
    type(await screen.findByLabelText(/PIN de acesso/), '0000');
    click(/Entrar/);
    expect(await screen.findByText('PIN incorrecto.')).toBeTruthy();
  });
  it('cria um prato novo em 3 passos', async () => {
    login();
    go('/admin/cardapio/novo');
    type(await screen.findByLabelText('Nome'), 'Prato de teste');
    click(/Seguinte/);
    type(await screen.findByLabelText('Preço'), '123');
    click(/Seguinte/);
    expect(await screen.findByText('Detalhes (opcional)')).toBeTruthy();
    click(/Guardar$/);
    await waitFor(() => expect(JSON.parse(localStorage.getItem('brasa:v1:products')).some(p => p.name === 'Prato de teste' && p.price === 123)).toBe(true));
    expect(await screen.findByText('Prato de teste')).toBeTruthy();
  });
  it('não avança sem nome nem preço', async () => {
    login();
    go('/admin/cardapio/novo');
    click(/Seguinte/);
    expect(await screen.findByText('Dá um nome ao item.')).toBeTruthy();
  });
  it('desliga um prato (esgotado) na lista', async () => {
    login();
    go('/admin/cardapio');
    fireEvent.click(await screen.findByRole('switch', { name: /Picanha na brasa disponível/ }));
    await waitFor(() => expect(JSON.parse(localStorage.getItem('brasa:v1:products')).find(p => p.id === '1').available).toBe(false));
  });
  it('WhatsApp inválido é recusado', async () => {
    login();
    go('/admin/definicoes/contactos');
    type(await screen.findByLabelText(/WhatsApp \(recebe/), '84abc');
    click(/Guardar/);
    expect(await screen.findByText(/Só números/)).toBeTruthy();
  });
  it('cria um espaço VIP', async () => {
    login();
    go('/admin/espacos/novo');
    type(await screen.findByLabelText('Nome'), 'Camarote');
    fireEvent.click(screen.getByRole('switch', { name: 'Espaço VIP' }));
    click(/Seguinte/);
    click(/Guardar/);
    await waitFor(() => expect(JSON.parse(localStorage.getItem('brasa:v1:spaces')).some(s => s.name === 'Camarote' && s.vip)).toBe(true));
  });
});
