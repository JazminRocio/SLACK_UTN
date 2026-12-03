import nodemailer from "nodemailer";
import ENVIROMENT from "./enviroment.config.js";

/*
    En algunas redes locales (antivirus o proxies que inspeccionan TLS el
    certificado de Gmail llega firmado por una CA propia y Node lo rechaza con
    "self-signed certificate in certificate chain".

    GMAIL_TLS_REJECT_UNAUTHORIZED=false desactiva esa validacion SOLO para
    desarrollo. En produccion la variable no se define y se mantiene estricta.
*/
const reject_unauthorized = ENVIROMENT.GMAIL_TLS_REJECT_UNAUTHORIZED !== 'false'

const mailer_transporter = nodemailer.createTransport(
    {
        service: 'gmail',
        auth: {
            user: ENVIROMENT.GMAIL_USER,
            pass: ENVIROMENT.GMAIL_PASSWORD
        },
        tls: {
            rejectUnauthorized: reject_unauthorized
        },
        //Evita que un endpoint quede colgado si SMTP no responde
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000
    }
)

export default mailer_transporter
