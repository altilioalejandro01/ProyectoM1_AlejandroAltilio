const formGenerator = document.querySelector('#form-generator')
const colorCountSelect = document.querySelector('#color-count')
const colorList = document.querySelector('.color-list')
const defaultNumColors = 5
const minColors = 1
const maxColors = 9
let colorPalette = []

formGenerator.addEventListener('submit', event => {
    event.preventDefault()
    createColorPalette(colorPalette.length)
    update()
})