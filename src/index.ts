export {
    GridSplitter,
    HORIZONTAL,
    VERTICAL
} from './components/GridSplitter.js'
import { GridSplitter } from './components/GridSplitter.js'

declare global {
    interface HTMLElementTagNameMap {
        'grid-splitter': GridSplitter
    }
}
