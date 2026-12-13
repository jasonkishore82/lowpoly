import { Component } from 'react'

/**
 * Catches render errors from a single model so a broken file shows a message
 * instead of blanking the whole gallery or viewer.
 */
export default class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  componentDidCatch(error) { console.error(`[model: ${this.props.name ?? 'unknown'}]`, error) }
  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null })
  }
  render() {
    if (!this.state.error) return this.props.children
    return this.props.fallback ?? null
  }
}
