import { createRoot } from 'react-dom/client'
import { Preview } from './Preview'
import { Network } from './Network'
import { Field } from '../features/field'

const container = document.getElementById('root')
if (!container) throw new Error('Missing root container')
const root = createRoot(container)
function render() {
  root.render(location.hash === '#preview' ? <Preview /> : <Field><Network compact={false} /><Network compact /></Field>)
}
window.addEventListener('hashchange', render)
render()
