import { Link } from 'react-router'
import WorkspaceList from '../../components/WorkspaceList/WorkspaceList.jsx'
import './HomeScreen.css'

function HomeScreen() {
    return (
        <main className="home-page center-page">
            <section className="home-card" aria-labelledby="home-title">
                <header className="home-card__header card-header">
                    <img
                        className="home-card__logo card-logo"
                        src="https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg"
                        alt="Slack"
                        height="26"
                    />
                    <h1 className="home-card__title card-title" id="home-title">
                        Bienvenido a Slack
                    </h1>
                    <p className="home-card__subtitle card-subtitle">
                        Elegí un espacio de trabajo para continuar.
                    </p>
                </header>

                <div className="home-card__section">
                    <div className="home-card__section-header">
                        <h2 className="home-card__section-title">Espacios de trabajo</h2>
                    </div>
                    <WorkspaceList />
                </div>

                <div className="home-card__footer">
                    <Link className="home-card__footer-link" to="/workspaces/new">
                        Crea un nuevo espacio de trabajo
                    </Link>

                    <p className="home-card__footer-help">
                        <span className="home-card__footer-question">
                            ¿No encuentras tu espacio de trabajo?
                        </span>{' '}
                        <Link className="home-card__footer-link" to="/login">
                            Prueba con otro correo electrónico
                        </Link>
                    </p>
                </div>
            </section>
        </main>
    )
}

export default HomeScreen
