const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const { startTestServer } = require('./helpers/server')

test('POST /contact persists a valid submission and shows success', async (t) => {
    const { baseUrl, stop, dataDir } = await startTestServer()
    t.after(stop)

    const res = await fetch(`${baseUrl}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            Name: 'Alice',
            email: 'alice@example.com',
            Message: 'Hello there',
        }),
    })

    assert.equal(res.status, 200)
    const html = await res.text()
    assert.match(html, /Thanks! Your message has been received\./)

    const stored = JSON.parse(fs.readFileSync(path.join(dataDir, 'messages.json'), 'utf8'))
    assert.equal(stored.length, 1)
    assert.equal(stored[0].name, 'Alice')
    assert.equal(stored[0].email, 'alice@example.com')
    assert.equal(stored[0].message, 'Hello there')
    assert.match(stored[0].receivedAt, /\d{4}-\d{2}-\d{2}T/)
})

test('POST /contact rejects when name or email is missing', async (t) => {
    const { baseUrl, stop, dataDir } = await startTestServer()
    t.after(stop)

    const res = await fetch(`${baseUrl}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ Name: 'Bob' }),
    })

    assert.equal(res.status, 400)
    const html = await res.text()
    assert.match(html, /Please provide both your name and email\./)

    assert.equal(fs.existsSync(path.join(dataDir, 'messages.json')), false)
})

test('GET /contact renders the form', async (t) => {
    const { baseUrl, stop } = await startTestServer()
    t.after(stop)

    const res = await fetch(`${baseUrl}/contact`)
    assert.equal(res.status, 200)
    const html = await res.text()
    assert.match(html, /Contact Me/)
    assert.match(html, /fa-github/)
    assert.match(html, /fa-gitlab/)
})

test('POST /contact fires webhook when CONTACT_WEBHOOK_URL is set', async (t) => {
    process.env.CONTACT_WEBHOOK_URL = 'https://hooks.example.com/test'
    t.after(() => { delete process.env.CONTACT_WEBHOOK_URL })

    const { baseUrl, stop } = await startTestServer()
    t.after(stop)

    const calls = []
    const originalFetch = global.fetch
    global.fetch = async (url, init) => {
        if (typeof url === 'string' && url.startsWith('https://hooks.example.com/')) {
            calls.push({ url, body: init && init.body })
            return { ok: true, status: 200, json: async () => ({}) }
        }
        return originalFetch(url, init)
    }
    t.after(() => { global.fetch = originalFetch })

    const res = await fetch(`${baseUrl}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
            Name: 'Carol',
            email: 'carol@example.com',
            Message: 'Ping',
        }),
    })
    assert.equal(res.status, 200)

    await new Promise((r) => setTimeout(r, 50))

    assert.equal(calls.length, 1)
    assert.equal(calls[0].url, 'https://hooks.example.com/test')
    const sent = JSON.parse(calls[0].body)
    assert.match(sent.text, /Carol/)
    assert.match(sent.text, /carol@example\.com/)
    assert.match(sent.content, /Ping/)
})
