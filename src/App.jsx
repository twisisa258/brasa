import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Navigate } from 'react-router-dom';
import Layout, { FlowLayout } from './components/Layout.jsx';
import { PageSkeleton } from './components/Skeleton.jsx';

/* Item 1/11 — cada página (e a área admin inteira) é um ficheiro JS separado, descarregado só quando preciso */
const Home = lazy(() => import('./pages/Home.jsx'));
const Menu = lazy(() => import('./pages/Menu.jsx'));
const Prato = lazy(() => import('./pages/Prato.jsx'));
const Espacos = lazy(() => import('./pages/Espacos.jsx'));
const Pedido = lazy(() => import('./pages/Pedido.jsx'));
const Reservas = lazy(() => import('./pages/Reservas.jsx'));
const Contactos = lazy(() => import('./pages/Contactos.jsx'));
const Historia = lazy(() => import('./pages/Historia.jsx'));
const PedidoEnviado = lazy(() => import('./pages/PedidoEnviado.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="menu" element={<Menu />} />
        <Route path="prato/:id" element={<Prato />} />
        <Route path="espacos" element={<Espacos />} />
        <Route path="contactos" element={<Contactos />} />
        <Route path="historia" element={<Historia />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      {/* ecrãs de acção: um passo de cada vez, sem distracções */}
      <Route element={<FlowLayout />}>
        <Route path="pedido" element={<Pedido />} />
        <Route path="reservas" element={<Reservas />} />
        <Route path="pedido-enviado" element={<PedidoEnviado />} />
      </Route>
      <Route path="carrinho" element={<Navigate to="/pedido" replace />} />
      <Route path="checkout" element={<Navigate to="/pedido?passo=2" replace />} />
      <Route path="/admin/*" element={<Suspense fallback={<PageSkeleton />}><AdminApp /></Suspense>} />
    </Routes>
  );
}
