import { Component } from 'react';
import Icon from './Icon.jsx';

/* Item 20 — apanha erros de renderização e falhas ao carregar partes lazy (ex.: sem internet) */
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { console.error('[Brasa] erro de interface:', error, info?.componentStack); }
  render() {
    if (!this.state.error) return this.props.children;
    const chunk = /Loading chunk|dynamically imported module|Importing a module script failed/i.test(String(this.state.error?.message));
    return (
      <div className="error-screen" role="alert">
        <div>
          <Icon name="alert" size={36} />
          <h1 className="t-heading">{chunk ? 'Não conseguimos carregar esta página.' : 'Algo correu mal.'}</h1>
          <p className="t-body">{chunk ? 'Verifica a tua ligação à internet e tenta outra vez.' : 'O erro foi registado. Podes tentar de novo ou voltar ao início.'}</p>
          <div className="cluster">
            <button type="button" className="btn btn-primary" onClick={() => (chunk ? window.location.reload() : this.setState({ error: null }))}>Tentar de novo</button>
            <a className="btn btn-ghost" href="/">Ir para o início</a>
          </div>
        </div>
      </div>
    );
  }
}
