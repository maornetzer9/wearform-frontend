export function createGenerationFlight() {
    const flight = { active: false, id: 0, mode: null }

    return {
        get active() {
            return flight.active
        },
        get mode() {
            return flight.mode
        },
        begin(mode) {
            if (flight.active) return 0
            flight.id += 1
            flight.active = true
            flight.mode = mode
            return flight.id
        },
        matches(id) {
            return flight.id === id
        },
        finish(id) {
            if (flight.id !== id) return false
            flight.active = false
            flight.mode = null
            return true
        },
        abandon(mode) {
            if (!flight.active || flight.mode !== mode) return false
            flight.id += 1
            flight.active = false
            flight.mode = null
            return true
        },
    }
}
