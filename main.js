const formGenerator = document.querySelector('#form-generator')
const colorCountSelect = document.querySelector('#color-count')
const colorList = document.querySelector('.color-list')
const defaultNumColors = 5
const minColors = 1
const maxColors = 9
let colorPalette = []
let copyTimeout

createColorPalette(defaultNumColors)

formGenerator.addEventListener('submit', event => {
    event.preventDefault()
    const numColors = Number(colorCountSelect.value) || defaultNumColors
    createColorPalette(numColors)
})

colorList.addEventListener('click', event => {
    const target = event.target

    if (target.classList.contains('color-hex-code') || target.classList.contains('color-hsl-code')) {
        copyToClipboard(target.textContent)
    }
})

function copyToClipboard(text) {
    navigator.clipboard.writeText(text)

    const copyContainer = document.querySelector('#copy')
    if (copyContainer) {
        copyContainer.innerHTML = `
            <div class="copy-container">
                <p>Color copiado exitosamente! (${text})</p>
            </div>
        `

        clearTimeout(copyTimeout)
        copyTimeout = setTimeout(() => {
            copyContainer.innerHTML = ''
        }, 2000)
    }
}

function createColorPalette(numColors) {
    colorPalette = []
    colorList.innerHTML = ''

    for (let i = 0; i < numColors; i++) {
        const colorGen = createRandomColor()
        colorPalette.push(colorGen)

        const colorNode = document.createElement('div')
        colorNode.classList.add('color')
        colorList.appendChild(colorNode)

        update(colorGen, colorNode)
    }
}

function createRandomColor(sAux, lAux) {
    if (sAux === undefined) sAux = parseInt(Math.random() * 45) + 5
    if (lAux === undefined) lAux = parseInt(Math.random() * 45) + 5
    const h = parseInt(Math.random() * 360)
    const s = parseInt(Math.random() * 50) + sAux
    const l = parseInt(Math.random() * 50) + lAux
    return { h, s, l }
}

function hslToRgb(h, s, l) {
    s /= 100
    l /= 100
    const k = n => (n + h / 30) % 12
    const a = s * Math.min(l, 1 - l)
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
    return [Math.round(255 * f(0)), Math.round(255 * f(8)), Math.round(255 * f(4))]
}

function rgbToHex(rgbArr) {
    const componentToHex = color => {
        const hex = color.toString(16)
        return hex.length == 1 ? "0" + hex : hex
    }
    return componentToHex(rgbArr[0]) + componentToHex(rgbArr[1]) + componentToHex(rgbArr[2])
}

function update(colorHSL, colorNode) {
    const { h, s, l } = colorHSL
    const rgbColor = hslToRgb(h, s, l)
    const hexColor = rgbToHex(rgbColor).toUpperCase()

    colorNode.style.backgroundColor = `hsl(${h}deg ${s}% ${l}%)`

    colorNode.innerHTML = `
        <div class="color-codes">
            <div class="code-group">
                <span class="code-label">HEX</span>
                <span class="color-hex-code">#${hexColor}</span>
            </div>
            <div class="code-group">
                <span class="code-label">HSL</span>
                <span class="color-hsl-code">${h}, ${s}%, ${l}%</span>
            </div>
        </div>
    `
}
