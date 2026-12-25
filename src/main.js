import './style.css'

const app = document.querySelector('#app')
const shell = document.createElement('main')
shell.className = 'site-shell'

const hero = document.createElement('section')
hero.className = 'hero'

const eyebrow = document.createElement('p')
eyebrow.className = 'eyebrow'
eyebrow.textContent = 'SOLUSI AUDIOVISUAL & TEKNOLOGI RUANG'

const title = document.createElement('h1')
title.textContent = 'S.E.P.H.I.A.'

const intro = document.createElement('p')
intro.className = 'intro'
intro.textContent =
  'Konsultasi produk untuk AVer, Astros, Tenveo, ATEN, AIMICIOT, dan Targus.'

const brands = document.createElement('div')
brands.className = 'brand-list'
for (const brand of ['AVer', 'Astros', 'Tenveo', 'ATEN', 'AIMICIOT', 'Targus']) {
  const item = document.createElement('span')
  item.textContent = brand
  brands.append(item)
}

hero.append(eyebrow, title, intro, brands)

const chat = document.createElement('aside')
chat.className = 'chat-panel'
chat.setAttribute('aria-label', 'Chat dengan S.E.P.H.I.A.')

const header = document.createElement('header')
header.className = 'chat-header'
const headerText = document.createElement('div')
const chatTitle = document.createElement('strong')
chatTitle.textContent = 'S.E.P.H.I.A. Assistant'
const chatStatus = document.createElement('span')
chatStatus.className = 'chat-status'
chatStatus.textContent = 'Siap membantu'
headerText.append(chatTitle, chatStatus)
header.append(headerText)

const messages = document.createElement('div')
messages.className = 'chat-messages'
messages.setAttribute('role', 'log')
messages.setAttribute('aria-live', 'polite')

const welcome = document.createElement('p')
welcome.className = 'chat-message assistant'
welcome.textContent =
  'Halo! Saya dapat membantu mencari informasi tentang AVer, Astros, Tenveo, ATEN, AIMICIOT, dan Targus.'
messages.append(welcome)

const form = document.createElement('form')
form.className = 'chat-form'

const input = document.createElement('textarea')
input.name = 'message'
input.rows = 2
input.maxLength = 2000
input.placeholder = 'Tanyakan produk atau solusi...'
input.setAttribute('aria-label', 'Pesan')

const send = document.createElement('button')
send.type = 'submit'
send.textContent = 'Kirim'

form.append(input, send)
chat.append(header, messages, form)
shell.append(hero, chat)
app.append(shell)

const history = []
const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY
let turnstileToken = ''

function loadTurnstile() {
  if (!turnstileSiteKey) return

  const script = document.createElement('script')
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js'
  script.async = true
  script.defer = true
  document.head.append(script)

  const widget = document.createElement('div')
  widget.className = 'turnstile'
  form.before(widget)
  script.onload = () => {
    window.turnstile.render(widget, {
      sitekey: turnstileSiteKey,
      callback(token) {
        turnstileToken = token
      },
    })
  }
}

function appendMessage(role, text) {
  const node = document.createElement('p')
  node.className = `chat-message ${role}`
  node.textContent = text
  messages.append(node)
  messages.scrollTop = messages.scrollHeight
  return node
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  const message = input.value.trim()
  if (!message) return

  appendMessage('user', message)
  input.value = ''
  send.disabled = true
  const pending = appendMessage('assistant', 'Memproses...')

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        history,
        turnstileToken,
      }),
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(data.error || 'Permintaan gagal diproses.')
    }

    pending.textContent = data.answer
    history.push({ role: 'user', content: message })
    history.push({ role: 'assistant', content: data.answer })
    if (history.length > 8) history.splice(0, history.length - 8)
    turnstileToken = ''
  } catch (error) {
    pending.textContent =
      error instanceof Error ? error.message : 'Terjadi kesalahan. Silakan coba lagi.'
  } finally {
    send.disabled = false
    input.focus()
  }
})

loadTurnstile()
