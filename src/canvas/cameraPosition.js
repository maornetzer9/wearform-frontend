const NARROW_VIEWPORT = 600
const COMPACT_VIEWPORT = 1260
const SHIRT_WIDTH = 0.56
const HALF_FOV = (25 * Math.PI) / 360

const distanceForFraction = (fraction, width, height) => {
    const aspect = width / Math.max(height, 1)
    return (SHIRT_WIDTH / fraction) / (2 * Math.tan(HALF_FOV) * aspect)
}

export function shirtCameraPosition(width, height, intro) {
    const isBreakPoint = width <= COMPACT_VIEWPORT
    const isMobile = width <= NARROW_VIEWPORT

    if (intro) {
        if (isMobile) {
            const distance = distanceForFraction(0.76, width, height)
            // Portrait phones need the collar below the intro button. Landscape stays put.
            const dropScale = height > width ? 0.36 : 0.16
            const drop = distance * Math.tan(HALF_FOV) * dropScale
            return [0, drop, distance]
        }
        if (isBreakPoint && height > width) {
            const distance = distanceForFraction(0.62, width, height)
            const drop = distance * Math.tan(HALF_FOV) * 0.35
            return [0, drop, distance]
        }
        if (isBreakPoint && height <= 900) {
            const separateSleeve = width >= 960 && width <= 1100
            return [separateSleeve ? -0.17 : -0.08, 0.09, 2]
        }
        if (isBreakPoint) return [0, 0, 2]
        return [-0.4, 0, 2]
    }

    if (isMobile) {
        const distance = distanceForFraction(0.58, width, height)
        return [-0.16, 0, distance]
    }

    const aspect = width / Math.max(height, 1)
    const visibleWidth = 4 * Math.tan(HALF_FOV) * aspect
    const sideMargin = (1 - SHIRT_WIDTH / visibleWidth) * width / 2
    return sideMargin < 88
        ? [0, 0, distanceForFraction((width - 176) / width, width, height)]
        : [0, 0, 2]
}
