import { Component, type ReactNode } from 'react'

export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="panel">
        <h1>Esta tela parou</h1>
        <span role="alert" className="mute">Algo deu errado aqui. As outras telas continuam funcionando.</span>
        <div className="row"><button type="button" className="btn primary" onClick={() => this.setState({ failed: false })}>Tentar de novo</button></div>
      </main>
    )
  }
}
