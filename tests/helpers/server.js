const fs = require('fs')
const os = require('os')
const path = require('path')

const startTestServer = async () => {
    const tmpDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-test-'))
    process.env.PORTFOLIO_DATA_DIR = tmpDataDir
    process.env.MAPBOX_ACCESS_TOKEN = 'test-mapbox-token'
    process.env.OPENWEATHERMAP_API_KEY = 'test-owm-key'

    delete require.cache[require.resolve('../../src/app')]
    delete require.cache[require.resolve('../../src/utils/messages')]
    delete require.cache[require.resolve('../../src/utils/geocode')]
    delete require.cache[require.resolve('../../src/utils/forecast')]

    const app = require('../../src/app')

    const server = await new Promise((resolve) => {
        const s = app.listen(0, () => resolve(s))
    })
    const { port } = server.address()
    const baseUrl = `http://127.0.0.1:${port}`

    const stop = () =>
        new Promise((resolve) => {
            server.close(() => {
                fs.rmSync(tmpDataDir, { recursive: true, force: true })
                resolve()
            })
        })

    return { baseUrl, stop, dataDir: tmpDataDir }
}

module.exports = { startTestServer }
