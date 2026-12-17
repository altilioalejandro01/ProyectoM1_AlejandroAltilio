const formGenerator = document.querySelector('#form-generator')
const colorCountSelect = document.querySelector('#color-count')
const colorList = document.querySelector('.color-list')
const defaultNumColors = 5
const minColors = 1
const maxColors = 9
let colorPalette = []

createColorPalette(defaultNumColors)

formGenerator.addEventListener('submit', event => {
    event.preventDefault()
    const numColors = Number(colorCountSelect.value) || defaultNumColors
    createColorPalette(numColors)
})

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

function update(colorHSL, colorNode) {
    const { h, s, l } = colorHSL
    colorNode.style.backgroundColor = `hsl(${h}deg ${s}% ${l}%)`
}
