const notifyContact = async ({ name, email, message }) => {
    const url = process.env.CONTACT_WEBHOOK_URL
    if (!url) return

    const summary = `New portfolio contact from ${name} <${email}>${message ? `: ${message}` : ''}`
    const payload = { text: summary, content: summary }

    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        })
        if (!res.ok) {
            console.error(`[notify] webhook returned ${res.status}`)
        }
    } catch (err) {
        console.error('[notify] webhook failed:', err.message)
    }
}

module.exports = { notifyContact }
