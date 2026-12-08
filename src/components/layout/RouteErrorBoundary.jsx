import { Component } from 'react';
import PageLoader from './PageLoader';

// Lazy sayfa chunk'ı inemezse (ağ hatası, eski deploy) boş ekran yerine yeniden dene ekranı.
// App'te key={pathname} ile sarılır: başka sayfaya geçince sıfırlanır.
export default class RouteErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <PageLoader failed /> : this.props.children;
  }
}
