import { Component } from 'react';

// Sans lui, une erreur d'affichage laisserait un écran blanc.
export default class GardeFou extends Component {
  state = { erreur: null };
  static getDerivedStateFromError(erreur) {
    return { erreur };
  }
  render() {
    if (!this.state.erreur) return this.props.children;
    return (
      <main className="page">
        <h1>L'app a rencontré une erreur</h1>
        <p>Tes données sont toujours sur l'appareil. Détail : {String(this.state.erreur?.message)}</p>
        <button className="plein" onClick={() => { location.hash = '#/'; location.reload(); }}>Recharger</button>
      </main>
    );
  }
}
