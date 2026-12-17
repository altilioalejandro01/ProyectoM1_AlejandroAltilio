const formGenerator = document.querySelector('#form-generator')
const colorCountSelect = document.querySelector('#color-count')
const colorList = document.querySelector('.color-list')
const shareBtn = document.querySelector('#share')
const defaultNumColors = 5
const minColors = 1
const maxColors = 9
let colorPalette = []
let copyTimeout

init()

function init() {
    const url = new URL(location.href)
    const colorsParam = url.searchParams.get('colors')

    if (colorsParam) {
        const hexArray = colorsParam.split('-').slice(0, maxColors)
        colorPalette = hexArray.map(hex => {
            const rgb = hexToRgb(hex)
            const [h, s, l] = rgbToHslValues(rgb)
            return { h, s, l, locked: false }
        })
        renderPalette()
    } else {
        createColorPalette(defaultNumColors)
    }
}

formGenerator.addEventListener('submit', event => {
    event.preventDefault()
    const numColors = Number(colorCountSelect.value) || defaultNumColors
    createColorPalette(numColors)
})

shareBtn.addEventListener('click', () => {
    copyToClipboard(location.href, 'Enlace copiado exitosamente!')
})

colorList.addEventListener('click', event => {
    const target = event.target

    if (target.classList.contains('color-hex-code') || target.classList.contains('color-hsl-code')) {
        copyToClipboard(target.textContent, `Color copiado exitosamente! (${target.textContent})`)
    }
})

function copyToClipboard(text, message) {
    navigator.clipboard.writeText(text)

    const copyContainer = document.querySelector('#copy')
    if (copyContainer) {
        copyContainer.innerHTML = `
            <div class="copy-container">
                <p>${message}</p>
            </div>
        `

        clearTimeout(copyTimeout)
        copyTimeout = setTimeout(() => {
            copyContainer.innerHTML = ''
        }, 2000)
    }
}

function createColorPalette(numColors) {
    const newPalette = []

    for (let i = 0; i < numColors; i++) {
        if (colorPalette[i]?.locked) {
            newPalette.push(colorPalette[i])
        } else {
            newPalette.push({ ...createRandomColor(), locked: false })
        }
    }

    colorPalette = newPalette
    renderPalette()
}

function renderPalette() {
    colorList.innerHTML = ''
    colorList.classList.toggle('max-colors', colorPalette.length >= maxColors)
    colorCountSelect.value = colorPalette.length
    const template = document.querySelector('#color-template')

    colorPalette.forEach((colorObj, index) => {
        const colorNode = template.content.firstElementChild.cloneNode(true)
        colorList.appendChild(colorNode)
        update(colorObj, colorNode, index)
    })

    updateUrl()
}

function updateUrl() {
    const url = new URL(location.href)
    const paletteHex = colorPalette
        .map(({ h, s, l }) => rgbToHex(hslToRgb(h, s, l)).toUpperCase())
        .join('-')

    url.searchParams.set('colors', paletteHex)
    history.pushState(null, '', url)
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

function hexToRgb(hexColor) {
    const aRgbHex = hexColor.match(/.{1,2}/g)
    return [
        parseInt(aRgbHex[0], 16),
        parseInt(aRgbHex[1], 16),
        parseInt(aRgbHex[2], 16)
    ]
}

function rgbToHslValues([r, g, b]) {
    r /= 255; g /= 255; b /= 255
    const max = Math.max(r, g, b), min = Math.min(r, g, b)
    const l = (max + min) / 2
    let h = 0, s = 0
    if (max !== min) {
        const d = max - min
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
        if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
        else if (max === g) h = (b - r) / d + 2
        else h = (r - g) / d + 4
        h *= 60
    }
    return [Math.round(h), Math.round(s * 100), Math.round(l * 100)]
}

function luminance(r, g, b) {
    const a = [r, g, b].map(v => {
        v /= 255
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
    })
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722
}

function contrast(rgb1, rgb2) {
    const lum1 = luminance(rgb1[0], rgb1[1], rgb1[2])
    const lum2 = luminance(rgb2[0], rgb2[1], rgb2[2])
    const brightest = Math.max(lum1, lum2)
    const darkest = Math.min(lum1, lum2)
    return (brightest + 0.05) / (darkest + 0.05)
}

function update(colorObj, colorNode, index) {
    const { h, s, l, locked } = colorObj
    const rgbColor = hslToRgb(h, s, l)
    const hexColor = rgbToHex(rgbColor).toUpperCase()
    const isBlack = contrast(rgbColor, [0, 0, 0]) > contrast(rgbColor, [255, 255, 255])

    colorNode.style.backgroundColor = `hsl(${h}deg ${s}% ${l}%)`
    colorNode.style.color = isBlack ? 'black' : 'white'

    const hexBtn = colorNode.querySelector('.color-hex-code')
    const hslBtn = colorNode.querySelector('.color-hsl-code')
    hexBtn.textContent = `#${hexColor}`
    hslBtn.textContent = `${h}, ${s}%, ${l}%`

    const padlockBtn = colorNode.querySelector('.padlock')
    const deleteBtn = colorNode.querySelector('.delete-color')
    const addBtn = colorNode.querySelector('.add-color')

    if (!isBlack) {
        padlockBtn.classList.add('invert')
        deleteBtn.classList.add('invert')
        addBtn.classList.add('invert')
    }

    if (locked) {
        padlockBtn.classList.add('locked')
        padlockBtn.classList.remove('unlocked')
    }

    padlockBtn.addEventListener('click', () => {
        colorObj.locked = !colorObj.locked
        padlockBtn.classList.toggle('locked')
        padlockBtn.classList.toggle('unlocked')
    })

    deleteBtn.addEventListener('click', () => {
        if (colorPalette.length <= minColors) return
        colorPalette.splice(index, 1)
        renderPalette()
    })

    addBtn.addEventListener('click', () => {
        if (colorPalette.length >= maxColors) return
        colorPalette.splice(index + 1, 0, { ...createRandomColor(), locked: false })
        renderPalette()
    })
}
