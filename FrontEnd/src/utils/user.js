/*
    Utilidades para mostrar usuarios en la interfaz.
    Se usan tanto en la barra lateral como en los mensajes.
*/

export function getInitials(username = '') {
    const words = username
        .trim()
        .split(/\s+/)
        .filter(Boolean)

    if (words.length === 0) {
        return '?'
    }

    const initials = words.length === 1
        ? words[0].slice(0, 2)
        : words[0][0] + words[words.length - 1][0]

    return initials.toUpperCase()
}

export function getMemberColor(username = '') {
    let hash = 0

    for (let index = 0; index < username.length; index++) {
        hash = (hash * 31 + username.charCodeAt(index)) % 360
    }

    return `hsl(${hash} 45% 42%)`
}
