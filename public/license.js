const { ipcRenderer } = require('electron')
 
window.addEventListener('DOMContentLoaded', () => {
  const gate = document.getElementById('formActivate')

  ipcRenderer.on('GATE_SUBMIT_FAILED', (event, data) => {
    const { message } = data
    const error = document.getElementById('message')
    error.innerHTML = message
    })  
 
  gate.addEventListener('submit', async event => {
    event.preventDefault()
 
    const data = new FormData(gate)
    const key = data.get('key')
    const name = data.get('name')
    const email = data.get('email')
 
    ipcRenderer.send('GATE_SUBMIT', { key, name, email})
  })
})