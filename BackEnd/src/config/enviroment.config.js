import dotenv from 'dotenv'

/* npm install dotenv*/

/*CARGA EN process.env LAS VARIABLES DE ENTORNO DEFINIDAS EN EL ARCHIVO .ENV*/

dotenv.config()
const ENVIROMENT = {
    MONGO_DB_URI: process.env.MONGO_DB_URI,
    MONGO_DB_NAME: process.env.MONGO_DB_NAME,
    JWT_SECRET_KEY: process.env.JWT_SECRET_KEY,
    GMAIL_USER: process.env.GMAIL_USER,
    GMAIL_PASSWORD: process.env.GMAIL_PASSWORD,
    /*
        Solo para entornos locales con antivirus/proxies que inspeccionan TLS
        (el certificado de Gmail llega firmado por una CA propia).
        En produccion debe quedar sin definir para mantener la validacion estricta.
    */
    GMAIL_TLS_REJECT_UNAUTHORIZED: process.env.GMAIL_TLS_REJECT_UNAUTHORIZED,
    URL_BACKEND: process.env.URL_BACKEND,

    PORT: process.env.PORT,

    URL_FRONTEND: process.env.URL_FRONTEND,

    INVITATION_EXPIRES_IN_DAYS: process.env.INVITATION_EXPIRES_IN_DAYS
}

export default ENVIROMENT