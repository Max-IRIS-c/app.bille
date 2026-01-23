function getNthWeekdayDates(year, nth, weekday) {
    const results = []

    for (let month = 0; month < 12; month++) {
        const date = (nth === -1)
            ? getLastWeekdayOfMonth(year, month, weekday)
            : getNthWeekdayOfMonth(year, month, weekday, nth)

        if (date) results.push(date)
    }

    return results
}

function getNthWeekdayOfMonth(year, month, weekday, nth) {
    let count = 0
    const date = new Date(year, month, 1)

    while (date.getMonth() === month) {
        if (date.getDay() === weekday) {
            count++
            if (count === nth) {
                return formatDate(date)
            }
        }
        date.setDate(date.getDate() + 1)
    }
    return null
}

function getLastWeekdayOfMonth(year, month, weekday) {
    const date = new Date(year, month + 1, 0)

    while (date.getMonth() === month) {
        if (date.getDay() === weekday) {
            return formatDate(date)
        }
        date.setDate(date.getDate() - 1)
    }
    return null
}

function formatDate(date) {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
}

module.exports = { getNthWeekdayDates }