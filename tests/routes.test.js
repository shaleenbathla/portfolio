const test = require('node:test')
const assert = require('node:assert/strict')

const { startTestServer } = require('./helpers/server')

test('help and fallback routes render the appropriate pages', async (t) => {
    const { baseUrl, stop } = await startTestServer()
    t.after(stop)

    for (const [path, expected] of [
        ['/', 'Weather App'],
        ['/help', 'This is some helpful text.'],
        ['/help/missing/article', 'Help article not found.'],
        ['/missing/page', 'Page not found.'],
    ]) {
        const res = await fetch(`${baseUrl}${path}`)
        assert.equal(res.status, 200)
        assert.ok((await res.text()).includes(expected), path)
    }
})
