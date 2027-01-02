
const template = document.createElement('template')
template.innerHTML = `  
    <style>
        #splitterGrid {
            position: absolute;
            display:flex;
            flex-grow: 1;
            flex-direction: row;        
            width: 100%;
            height: 100%;
        }   
        .slot {
            flex-grow: 1;
            display: flex;
        }     
        #splitter {
            flex-grow: 0;
            flex-shrink: 0;
            flex-basis: var(--gridsplitter-grip-width);
            cursor: ew-resize;
            transition: background-color 0.4s;
            background-color: var(--gridsplitter-grip-color);
            position: relative;
        }
        #splitter:hover {
            background-color: var(--gridsplitter-grip-hover-color);
        }
        #splitter:active {
            background-color: var(--gridsplitter-grip-active-color);
        }        
        #splitterGrid.vertical {
            flex-direction: column;
        }
        .secondInvisible #second, .secondInvisible #splitter {
            display: none;
        }
        .vertical #splitter {
            cursor: ns-resize;
        }
        #grip {
            position: absolute;
            z-index: 1000;
            top: 0px;
            left: calc(var(--gridsplitter-grip-padding) * -1);
            right: calc(var(--gridsplitter-grip-padding) * -1);
            bottom: 0px;
        }
        #grip.horizontal-grip {
            top: calc(var(--gridsplitter-grip-padding) * -1);
            left: 0px;
            right: 0px;
            bottom: calc(var(--gridsplitter-grip-padding) * -1);
        }
    </style>
    <div id="splitterGrid">
        <div class="slot" id="first">
            <slot name="first"></slot>
        </div>
        <div id="splitter">
            <div id="grip"></div>
        </div>
        <div class="slot" id="second">
            <slot name="second"></slot>
        </div>
    </div>
` 
export const HORIZONTAL = "horizontal"
export const VERTICAL = "vertical"

export class GridSplitter extends HTMLElement {
    constructor() {
        super()

        const style = document.createElement("style")
        document.head.appendChild(style)
        style.textContent = `:root {
            --gridsplitter-grip-width: 6px;
            --gridsplitter-grip-padding: 0px;
            --gridsplitter-grip-color: lightgray;
            --gridsplitter-grip-hover-color: rgb(180, 180, 180);
            --gridsplitter-grip-active-color: rgb(120, 120, 120);
        }
        @media (prefers-color-scheme: dark) {
            :root {
                --gridsplitter-grip-color: darkgray;
                --gridsplitter-grip-hover-color: rgb(94, 94, 94);
                --gridsplitter-grip-active-color: rgb(61, 61, 61);
            }
        }`

        this.style.position = 'relative'
        this.style.overflow = 'hidden'
    }

    connectedCallback() {
        this.shadow = this.attachShadow({ mode: "open" })
        this.shadow.appendChild(template.content.cloneNode(true))
        this.splitterGrid = this.shadow.getElementById("splitterGrid")!
        this.splitter = this.shadow.getElementById("splitter")!
        this.first = this.shadow.getElementById("first")!
        this.second = this.shadow.getElementById("second")!
        this.grip = this.shadow.getElementById("grip")!
        if (this.getAttribute("orientation") == VERTICAL) {
            this.splitterGrid.classList.add("vertical")
            this.grip.classList.add("horizontal-grip")
        }

        this.splitter.addEventListener("mousedown", evt => {
            if (evt.which != 1) 
    			return
            const isVertical = this.getAttribute("orientation") == VERTICAL
		    const size1 = isVertical ? this.first.offsetHeight : this.first.offsetWidth
		    const size2 = isVertical ? this.second.offsetHeight : this.second.offsetWidth
		    const initialPosition = isVertical ? evt.pageY : evt.pageX		

            let timestap = performance.now()

            const onmousemove = (evt: MouseEvent) => {

                const newTime = performance.now()
                const diff = newTime - timestap
                if (diff > 20) {
                    timestap = newTime

                    let delta = (isVertical ? evt.pageY : evt.pageX) - initialPosition
                    if (delta < 10 - size1)
                        delta = 10 - size1
                    if (delta > (isVertical ? this.first.parentElement!.offsetHeight : this.first.parentElement!.offsetWidth) - 10 - size1 - 6)
                        delta = (isVertical ? this.first.parentElement!.offsetHeight : this.first.parentElement!.offsetWidth) - 10 - size1 - 6

                    const newSize1 = size1 + delta
                    const newSize2 = size2 - delta

                    const procent2 = newSize2 / (newSize2 + newSize1 + 
                        (isVertical ? this.splitter.offsetHeight : this.splitter.offsetWidth)) * 100

                    const size = `0 0 ${procent2}%` 
                    this.second.style.flex = size
                    this.dispatchEvent(new CustomEvent('position-changed'))

                    // if (positionChanged)
                    // positionChanged()
                }
                evt.stopPropagation()
                evt.preventDefault()
            }

            const onmouseup = (evt: MouseEvent) => {
                window.removeEventListener('mousemove', onmousemove, true)
                window.removeEventListener('mouseup', onmouseup, true)

                evt.stopPropagation()
                evt.preventDefault()
            }

            window.addEventListener('mousemove', onmousemove, true)
            window.addEventListener('mouseup', onmouseup, true)

            evt.stopPropagation()
            evt.preventDefault()        		
        })
        
        this.updateOrientation()
        this.updateSecondInvisible()
    }

    static get observedAttributes() {
        return ['orientation', 'secondinvisible']
    }

    attributeChangedCallback(attributeName: string, _: any, newValue: string) {
        if (!this.splitterGrid)
            return
        
        switch (attributeName) {
            case "orientation":
                this.updateOrientation()
                break
            case "secondinvisible":
                this.updateSecondInvisible()
        }
    }

    get secondInvisible() {
        return this.getAttribute("secondInvisible") == "true"
    }

    set secondInvisible(val: boolean) {
        this.setAttribute("secondInvisible", val ? "true" : "false" )
    }

    private updateOrientation() {
        this.splitterGrid.classList.toggle('vertical', this.getAttribute('orientation') == VERTICAL)
        this.grip.classList.toggle("horizontal-grip", this.getAttribute('orientation') == VERTICAL)
    }

    private updateSecondInvisible() {
        this.splitterGrid.classList.toggle('secondInvisible', this.getAttribute('secondinvisible') == 'true')
    }

    private splitterGrid!: HTMLElement
    private splitter!: HTMLElement
    private first!: HTMLElement
    private second!: HTMLElement
    private shadow!: ShadowRoot
    private grip!: HTMLElement

}
customElements.define('grid-splitter', GridSplitter)