const geocode = async (address) => {
    const token = process.env.MAPBOX_ACCESS_TOKEN
    if (!token) {
        throw new Error('MAPBOX_ACCESS_TOKEN is not set')
    }

    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json?access_token=${token}&limit=1`

    let res
    try {
        res = await fetch(url)
    } catch (e) {
        throw new Error('Unable to connect to location service!')
    }

    if (!res.ok) {
        throw new Error(`Location service returned ${res.status}`)
    }

    const body = await res.json()
    if (!body.features || body.features.length === 0) {
        throw new Error('Unable to find location. Try another search!')
    }

    const [longitude, latitude] = body.features[0].center
    return {
        latitude,
        longitude,
        location: body.features[0].place_name,
    }
}

module.exports = geocode
