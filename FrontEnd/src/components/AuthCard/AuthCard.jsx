import React, { useId } from 'react'
import './AuthCard.css'

/*
    Bloque centrado reutilizable para pantallas de autenticación.
    No incluye panel de marca: solo el icono, el título, el contenido
    (formulario) y el footer.
*/
function AuthCard({
    icon,
    iconAlt = 'Slack',
    title,
    subtitle,
    footer,
    children,
}) {
    const titleId = useId()

    return (
        <main className="auth-card-page">
            <section className="auth-card" aria-labelledby={titleId}>
                <header className="auth-card__header">
                    {icon && (
                        <img
                            className="auth-card__icon"
                            src={icon}
                            alt={iconAlt}
                            title={iconAlt}
                            height="26"
                        />
                    )}

                    <h1 className="auth-card__title" id={titleId}>
                        {title}
                    </h1>

                    {subtitle && (
                        <p className="auth-card__subtitle">{subtitle}</p>
                    )}
                </header>

                {children}

                {footer && (
                    <footer className="auth-card__footer">{footer}</footer>
                )}
            </section>
        </main>
    )
}

export default AuthCard
