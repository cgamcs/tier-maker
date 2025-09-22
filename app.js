// jquery para elementos
const $ = el => document.querySelector(el)
const $$ = el => document.querySelectorAll(el)

const imageInput = $('#image-input')
const itemsSection = $('#selector-items')
const resetButton = $('#reset-tier-button')
const saveButton = $('#save-tier-button')

let images = []
// const localStorageImages = localStorage.getItem('images')
// if(!localStorageImages) {
//   localStorage.setItem('images', JSON.stringify([]))
// }
// const saveImages = JSON.parse(localStorageImages)
// saveImages.forEach(src => {
//   createItem(src)
//   console.log(src)
// })

function createItem(src) {
  const imgElement = document.createElement('IMG')
  // habilitando dragg & drop
  imgElement.draggable = true
  imgElement.src = src
  imgElement.className = 'item-image'

  // habilitando funciones para dragg & drop
  imgElement.addEventListener('dragstart', handleDraggStart)
  imgElement.addEventListener('dragend', handleDraggEnd)

  itemsSection.appendChild(imgElement)

  // images.push(src)
  // localStorage.setItem('images', JSON.stringify(images))

  return imgElement
}

function useFilesToCreateItems(files) {
  if(files && files.length > 0) {
    Array.from(files).forEach(file => {
      // filtro para admitir solo archivos png, jpeg y jpg
      if(file.type !== 'image/png' && file.type !== 'image/jpeg' && file.type !== 'image/jpg') return

      const reader = new FileReader()
  
      reader.onload = eReader => {
        createItem(eReader.target.result)
      }

      reader.readAsDataURL(file)
    })

  }
}

imageInput.addEventListener('change', e => {
  const {files} = e.target
  useFilesToCreateItems(files)
})

let draggedElement = null
let sourceContanier = null

const levels = $$('.tier .level')

levels.forEach(level => {
  level.addEventListener('drop', handleDrop)
  level.addEventListener('dragover', handleDragOver)
  level.addEventListener('dragleave', handleDragLeave)
})

itemsSection.addEventListener('drop', handleDrop)
itemsSection.addEventListener('dragover', handleDragOver)
itemsSection.addEventListener('dragleave', handleDragLeave)

itemsSection.addEventListener('drop', handleDropFromDesktop)
itemsSection.addEventListener('dragover', handleDragOverFromDesktop)

function handleDropFromDesktop(e) {
  e.preventDefault()

  const { currentTarget, dataTransfer } = e

  if(dataTransfer.types.includes('Files')) {
    currentTarget.classList.remove('drag-files')
    const {files} = dataTransfer
    useFilesToCreateItems(files)
  }
}

function handleDragOverFromDesktop(e) {
  e.preventDefault()

  const { currentTarget, dataTransfer } = e

  if(dataTransfer.types.includes('Files')) {
    currentTarget.classList.add('drag-files')
  }
}

function handleDrop(e) {
  e.preventDefault()

  const { currentTarget, dataTransfer } = e

  if(sourceContanier && draggedElement) {
    sourceContanier.removeChild(draggedElement)
  }

  if(draggedElement) {
    const src = dataTransfer.getData('text/plain')
    const imgElement = createItem(src)
    currentTarget.appendChild(imgElement)
  }

  currentTarget.classList.remove('drag-over')
  currentTarget.querySelector('.drag-preview')?.remove()
}

function handleDragOver(e) {
  e.preventDefault()

  const { currentTarget } = e

  if(sourceContanier === currentTarget) return

  currentTarget.classList.add('drag-over')
  const existPreview = currentTarget.querySelector('.drag-preview')
  
  if(draggedElement && !existPreview) {
    const previewElement = draggedElement.cloneNode(true)
    previewElement.classList.add('drag-preview')
    currentTarget.appendChild(previewElement)
  }
}

function handleDragLeave(e) {
  e.preventDefault()

  const { currentTarget } = e

  
  currentTarget.classList.remove('drag-over')
  currentTarget.querySelector('.drag-preview')?.remove()
}

function handleDraggStart(e) {
  draggedElement = e.target
  sourceContanier = draggedElement.parentNode
  e.dataTransfer.setData('text/plain', draggedElement.src)
}

function handleDraggEnd(e) {
  draggedElement = null
  sourceContanier = null
}

resetButton.addEventListener('click', () => {
  const items = $$('.tier .item-image')

  items.forEach(item => {
    item.remove()
    itemsSection.appendChild(item)
  })
})

saveButton.addEventListener('click', () => {
  const tier = $('.tier')
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  import('https://cdn.jsdelivr.net/npm/html2canvas-pro@1.5.8/+esm')
  .then(({ default: html2canvas }) => {
    html2canvas(tier).then(canvas => {
      ctx.drawImage(canvas, 0, 0)
      const imgURL = canvas.toDataURL('image/png')

      const downloadLink = document.createElement('a')
      downloadLink.download = 'tier.png'
      downloadLink.href = imgURL
      downloadLink.click()
    })
  })
})