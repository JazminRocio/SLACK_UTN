import React from 'react'
import './Alert.css'

const ROLE_BY_VARIANT = {
    error: 'alert',
    warning: 'alert',
    success: 'status',
    info: 'status',
}

/*
    Bloque de mensajes inline (sin modal ni overlay) reutilizable en toda la app.
    Uso:
    <Alert variant="error" title="No pudimos crear tu cuenta">{error}</Alert>
*/
function Alert({ variant = 'info', title, children, className = '', id }) {
    if (!title && !children) {
        return null
    }

    const role = ROLE_BY_VARIANT[variant] ?? 'status'

    return (
        <div
            className={`alert alert--${variant} ${className}`.trim()}
            id={id}
            role={role}
            aria-live={role === 'alert' ? 'assertive' : 'polite'}
            aria-atomic="true"
        >
            <div className="alert__content">
                {title && <p className="alert__title">{title}</p>}
                {children && <div className="alert__message">{children}</div>}
            </div>
        </div>
    )
}

export default Alert
