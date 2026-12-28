import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { failed: boolean };

/** Shows a calm recovery screen instead of a blank page when a view crashes. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page crashed', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="app-crash" role="alert">
        <img src="/assets/ghar-ke-swaad-logo-520.webp" alt="Ghar ke Swaad" width={520} height={173} />
        <h1>Something went wrong on this page</h1>
        <p>Your bag is safe. Please reload the page, or go back to the home page.</p>
        <div>
          <button className="button" type="button" onClick={() => window.location.reload()}>Reload this page</button>
          <a className="button ghost" href="/">Go to home page</a>
        </div>
        <p className="app-crash-help">Still stuck? Call +91-9971405181 or write to hello@gharkeswaad.in.</p>
      </div>
    );
  }
}
