const fs = require('fs')
const path = require('path')

const dataDir = () => process.env.PORTFOLIO_DATA_DIR || path.join(__dirname, '../../data')
const messagesFile = () => path.join(dataDir(), 'messages.json')

const saveMessage = ({ name, email, message }) => {
    const dir = dataDir()
    const file = messagesFile()
    fs.mkdirSync(dir, { recursive: true })
    let list = []
    try {
        list = JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch (e) {
        list = []
    }
    list.push({
        name,
        email,
        message: message || '',
        receivedAt: new Date().toISOString(),
    })
    fs.writeFileSync(file, JSON.stringify(list, null, 2))
}

module.exports = { saveMessage }
