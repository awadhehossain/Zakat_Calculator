import { Component, type ReactNode } from 'react'
import i18n from '../../i18n'

/** Shown when a step cannot be loaded, for example when the connection drops. */
export class Catch extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError = () => ({ broken: true })
  render() {
    if (!this.state.broken) return this.props.children
    return (
      <div role="alert" className="py-8 text-center">
        <p className="text-lg font-bold">{i18n.t('problem.step')}</p>
        <button type="button" className="btn btn-main mt-4" onClick={() => location.reload()}>{i18n.t('problem.reload')}</button>
      </div>
    )
  }
}
