import { Component } from 'react';
import { Link } from 'react-router-dom';

// Catches a crash inside one page so the header, menu and footer stay usable. It resets itself when you navigate (resetKey = the path).
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) {
    // A new deploy removes old chunk files. If a page chunk fails to load, reload once to pick up the new build.
    if (/dynamically imported module|Importing a module script failed|Loading chunk/i.test(String(error && error.message))) {
      try {
        if (!sessionStorage.getItem('chunk-reloaded')) { sessionStorage.setItem('chunk-reloaded', '1'); window.location.reload(); }
      } catch { /* storage unavailable: show the message instead */ }
    }
  }
  componentDidUpdate(prev) { if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null }); }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="wrap err-page" role="alert">
        <h1 className="page">Something went wrong on this page</h1>
        <p className="lead">The rest of the site still works. Try reloading; if it keeps happening, go back to the home page or pick another section from the menu.</p>
        <p className="err-actions">
          <button type="button" onClick={() => window.location.reload()}>Reload this page</button>
          <Link to="/">Go to the home page</Link>
          <Link to="/lab">Open the labs</Link>
        </p>
      </div>
    );
  }
}
