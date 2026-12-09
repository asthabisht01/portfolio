import { renderToString } from 'react-dom/server'
import App from './App'

/** Build-time snapshot of the first screen (nav + hero) for instant first paint. */
export function render() {
  return renderToString(<App />)
}
