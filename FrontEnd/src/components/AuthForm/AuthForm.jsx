import React from 'react'
import './AuthForm.css'

/*
    Formulario reutilizable para autenticación (registro, login, etc.).
    Los campos se configuran desde la pantalla y el feedback (error/éxito)
    se renderiza debajo del botón, siempre inline.
*/
function AuthForm({
    fields = [],
    values = {},
    onChange,
    onSubmit,
    loading = false,
    submitLabel = 'Continuar',
    loadingLabel = 'Cargando...',
    feedback = null,
    secondaryAction = null,
}) {
    return (
        <form className="auth-form" onSubmit={onSubmit} aria-busy={loading}>
            {fields.map((field) => {
                const id = field.id ?? `auth-${field.name}`
                const hintId = `${id}-hint`
                const describedBy = [
                    field.hint ? hintId : null,
                    field.describedBy,
                ].filter(Boolean).join(' ') || undefined

                const is_textarea = field.type === 'textarea'
                const value = values[field.name] ?? ''

                return (
                    <div className="auth-form__field field" key={field.name}>
                        <label className="auth-form__label field__label" htmlFor={id}>
                            {field.label}
                        </label>

                        {is_textarea ? (
                            <textarea
                                className="auth-form__input auth-form__textarea input textarea"
                                id={id}
                                name={field.name}
                                value={value}
                                onChange={onChange}
                                placeholder={field.placeholder}
                                required={field.required}
                                minLength={field.minLength}
                                maxLength={field.maxLength}
                                rows={field.rows ?? 4}
                                disabled={loading}
                                readOnly={field.readOnly}
                                aria-invalid={field.invalid ? 'true' : undefined}
                                aria-describedby={describedBy}
                            />
                        ) : (
                            <input
                                className="auth-form__input input"
                                id={id}
                                name={field.name}
                                type={field.type ?? 'text'}
                                value={value}
                                onChange={onChange}
                                placeholder={field.placeholder}
                                autoComplete={field.autoComplete}
                                inputMode={field.inputMode}
                                required={field.required}
                                minLength={field.minLength}
                                maxLength={field.maxLength}
                                disabled={loading}
                                readOnly={field.readOnly}
                                aria-invalid={field.invalid ? 'true' : undefined}
                                aria-describedby={describedBy}
                            />
                        )}

                        {field.hint && (
                            <p className="auth-form__hint hint" id={hintId}>
                                {field.hint}
                            </p>
                        )}

                        {field.showCounter && field.maxLength && (
                            <p className="auth-form__counter counter" aria-live="polite">
                                {String(value).length}/{field.maxLength}
                            </p>
                        )}
                    </div>
                )
            })}

            {secondaryAction && (
                <div className="auth-form__secondary">{secondaryAction}</div>
            )}

            <button
                className="auth-form__submit btn btn--primary btn--block"
                type="submit"
                disabled={loading}
                aria-busy={loading}
            >
                {loading && <span className="auth-form__spinner spinner" aria-hidden="true" />}
                <span>{loading ? loadingLabel : submitLabel}</span>
            </button>

            {feedback && (
                <div className="auth-form__feedback">{feedback}</div>
            )}
        </form>
    )
}

export default AuthForm
