require('dotenv').config()

const path = require('path')
const express = require('express')
const hbs = require('hbs')

const geocode = require('./utils/geocode')
const forecast = require('./utils/forecast')
const { saveMessage } = require('./utils/messages')
const { notifyContact } = require('./utils/notify')
const pkg = require('../package.json')

const app = express()
const port = process.env.PORT || 10000

const incPath = path.join(__dirname, '../inc')
const viewsPath = path.join(__dirname, '../templates/views')
const partialsPath = path.join(__dirname, '../templates/partials')

app.set('view engine', 'hbs')
app.set('views', viewsPath)
hbs.registerPartials(partialsPath)

app.use(express.static(incPath))
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

app.get('', (req, res) => {
    res.render('index', {
        title: 'Weather app',
        name: 'Shaleen'
    })
})

app.get('/about', (req, res) => {
    res.render('about', {
        title: 'About Me',
        name: 'Shaleen'
    })
})

app.get('/contact', (req, res) => {
    res.render('contact', {
        title: 'Contact',
        name: 'Shaleen',
    })
})

app.post('/contact', (req, res) => {
    const { Name, email, Message } = req.body
    if (!Name || !email) {
        return res.status(400).render('contact', {
            title: 'Contact',
            name: 'Shaleen',
            status: 'Please provide both your name and email.'
        })
    }
    try {
        saveMessage({ name: Name, email, message: Message })
    } catch (err) {
        console.error('[contact] failed to save message:', err)
        return res.status(500).render('contact', {
            title: 'Contact',
            name: 'Shaleen',
            status: 'Something went wrong on our end. Please try again later.'
        })
    }
    notifyContact({ name: Name, email, message: Message })
    res.render('contact', {
        title: 'Contact',
        name: 'Shaleen',
        status: 'Thanks! Your message has been received.'
    })
})

app.get('/help', (req, res) => {
    res.render('help', {
        title: 'Help',
        name: 'Shaleen',
        helpText: 'This is some helpful text.'
    })
})

app.get('/help/*path', (req, res) => {
    res.render('404', {
        title: 'ERROR 404',
        name: 'Shaleen',
        errorMessage: 'Help article not found.'
    })
})

app.get('/products', (req, res) => {
    if (!req.query.search) {
        return res.send({ error: 'No search term provided!' })
    }
    res.send({ products: [] })
})

app.get('/api/health', (req, res) => {
    res.json({
        status: 'ok',
        uptime: process.uptime(),
        version: pkg.version,
        timestamp: new Date().toISOString(),
    })
})

app.get('/weather', async (req, res) => {
    if (!req.query.address) {
        return res.send({ error: 'You must provide an address!' })
    }
    try {
        const { latitude, longitude, location } = await geocode(req.query.address)
        const forecastData = await forecast(latitude, longitude)
        res.send({
            address: req.query.address,
            location,
            forecast: forecastData
        })
    } catch (err) {
        res.send({ error: err.message })
    }
})

app.get('/{*path}', (req, res) => {
    res.render('404', {
        title: 'ERROR 404',
        name: 'Shaleen',
        errorMessage: 'Page not found.'
    })
})

if (require.main === module) {
    app.listen(port, () => {
        console.log('Server is up on port ' + port)
    })
}

module.exports = app
