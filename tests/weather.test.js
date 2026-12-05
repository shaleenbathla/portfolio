const test = require('node:test')
const assert = require('node:assert/strict')

const { startTestServer } = require('./helpers/server')

const stubFetch = (responder) => {
    const original = global.fetch
    global.fetch = async (url, init) => {
        if (typeof url === 'string' && (url.includes('mapbox.com') || url.includes('openweathermap.org'))) {
            const body = await responder(url)
            return {
                ok: true,
                status: 200,
                json: async () => body,
            }
        }
        return original(url, init)
    }
    return () => {
        global.fetch = original
    }
}

test('GET /weather without address returns an error', async (t) => {
    const { baseUrl, stop } = await startTestServer()
    t.after(stop)

    const res = await fetch(`${baseUrl}/weather`)
    const body = await res.json()
    assert.equal(body.error, 'You must provide an address!')
})

test('GET /weather returns location + forecast on success', async (t) => {
    const { baseUrl, stop } = await startTestServer()
    t.after(stop)

    const restore = stubFetch(async (url) => {
        if (url.includes('mapbox.com')) {
            return {
                features: [{ center: [-0.1278, 51.5074], place_name: 'London, UK' }],
            }
        }
        if (url.includes('openweathermap.org')) {
            return {
                cod: 200,
                weather: [{ description: 'clear sky' }],
                main: { temp: 18, feels_like: 17, humidity: 60 },
                wind: { speed: 4 },
            }
        }
        throw new Error('Unexpected URL: ' + url)
    })
    t.after(restore)

    const res = await fetch(`${baseUrl}/weather?address=London`)
    const body = await res.json()

    assert.equal(body.address, 'London')
    assert.equal(body.location, 'London, UK')
    assert.match(body.forecast, /clear sky/)
    assert.match(body.forecast, /18°C/)
    assert.match(body.forecast, /4 m\/s/)
})

test('GET /weather surfaces a friendly error when geocode fails', async (t) => {
    const { baseUrl, stop } = await startTestServer()
    t.after(stop)

    const restore = stubFetch(async () => ({ features: [] }))
    t.after(restore)

    const res = await fetch(`${baseUrl}/weather?address=NowhereLand`)
    const body = await res.json()
    assert.match(body.error, /Unable to find location/)
})

test('GET /api/health returns ok with uptime + version', async (t) => {
    const { baseUrl, stop } = await startTestServer()
    t.after(stop)

    const res = await fetch(`${baseUrl}/api/health`)
    assert.equal(res.status, 200)
    const body = await res.json()
    assert.equal(body.status, 'ok')
    assert.equal(typeof body.uptime, 'number')
    assert.equal(typeof body.version, 'string')
    assert.match(body.timestamp, /\d{4}-\d{2}-\d{2}T/)
})
