import { Component } from 'react';
import PageLoader from './PageLoader';

// Lazy sayfa chunk'ı inemezse (ağ hatası, eski deploy) boş ekran yerine yeniden dene ekranı.
// App'te key={pathname} ile sarılır: başka sayfaya geçince sıfırlanır.
// With a fallback prop (e.g. null) it renders that instead, so decorative parts fail silently.
export default class RouteErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return 'fallback' in this.props ? this.props.fallback : <PageLoader failed />;
  }
}
