const forecast = async (latitude, longitude) => {
    const apiKey = process.env.OPENWEATHERMAP_API_KEY
    if (!apiKey) {
        throw new Error('OPENWEATHERMAP_API_KEY is not set')
    }

    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`

    let res
    try {
        res = await fetch(url)
    } catch (e) {
        throw new Error('Unable to connect to weather service!')
    }

    const body = await res.json()
    if (body.cod !== 200) {
        throw new Error('Unable to find location: ' + (body.message || 'Unknown error'))
    }

    const weather = body.weather && body.weather[0]
    const main = body.main
    if (!weather || !main) {
        throw new Error('Incomplete weather data received.')
    }

    return `${weather.description}. It is currently ${main.temp}°C. Feels like ${main.feels_like}°C. Humidity: ${main.humidity}%. Wind speed: ${body.wind && body.wind.speed} m/s.`
}

module.exports = forecast
