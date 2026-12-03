import { Link, useLocation } from 'react-router'
import AuthCard from '../../components/AuthCard/AuthCard.jsx'
import Alert from '../../components/Alert/Alert.jsx'

/*
    Pantalla para cualquier ruta que no exista.
    Se registra con path="*" en App.jsx, por lo que tambien cubre URLs
    inventadas o con segmentos de mas.
*/
function NotFoundScreen() {
    const location = useLocation()

    return (
        <AuthCard
            icon="https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg"
            title="404 - Página no encontrada"
            subtitle="La dirección que buscás no existe o fue movida."
            footer={
                <p>
                    <Link to="/">Volver al inicio</Link>
                </p>
            }
        >
            <div className="auth-card__messages">
                <Alert variant="warning" title="No pudimos encontrar esta página">
                    Revisá la URL. La ruta solicitada fue <code>{location.pathname}</code>.
                </Alert>
            </div>
        </AuthCard>
    )
}

export default NotFoundScreen
