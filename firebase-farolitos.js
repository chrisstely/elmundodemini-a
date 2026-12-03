
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

/* CONEXIÓN CON NUESTRO MUNDITO */

const firebaseConfig = {
    apiKey: "AIzaSyAj2TRWPTABg3RSDiCM-3QqiyWuMi2M2Qs",
    authDomain: "el-mundito-de-mi-pastelito.firebaseapp.com",
    projectId: "el-mundito-de-mi-pastelito",
    storageBucket: "el-mundito-de-mi-pastelito.firebasestorage.app",
    messagingSenderId: "936208810098",
    appId: "1:936208810098:web:2fb960f7122be710c602eb"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

let usuario = null;
let dejarDeEscuchar = null;
let cajitaActual = null;

/* NUESTRO RINCONCITO PRIVADO */

function prepararFarolitos() {
    const cajita = document.querySelector(".cajitaFarolitos");

    if (cajita === cajitaActual) return;

    if (dejarDeEscuchar) {
        dejarDeEscuchar();
        dejarDeEscuchar = null;
    }

    cajitaActual = cajita;

    if (!cajita) return;

    cajita.innerHTML = `
        <h2>🏮 Nuestros farolitos de amor</h2>

        <p>Un rinconcito bajo las estrellas,
        solamente para nosotros dos. 💗</p>

        <div id="accesoFarolitos">
            <p>Entra a nuestro rinconcito privado.</p>

            <input id="correoFarolitos"
                type="email"
                placeholder="Tu correo"
                autocomplete="username">

            <input id="claveFarolitos"
                type="password"
                placeholder="Tu contraseñita"
                autocomplete="current-password">

            <button id="entrarFarolitos">
                💗 Entrar a nuestro cielito
            </button>
        </div>

        <div id="farolitosPrivados" hidden>
            <p>Juntitos bajo el mismo cielito. 🌙</p>

            <textarea id="deseoPersonal"
                maxlength="300"
                placeholder="Mi deseíto es..."></textarea>

            <button id="enviarFarolito">
                🏮 Soltar mi farolito
            </button>

            <details open>
                <summary>
                    💗 Nuestros deseos guardaditos
                </summary>
                <div id="listaFarolitos"></div>
            </details>

            <button id="salirFarolitos">
                Cerrar sesión
            </button>
        </div>

        <p id="mensajeFarolito">✧ ♡ ✧</p>
    `;

    cajita.querySelectorAll("input").forEach(input => {
        input.style.cssText = `
            width: 100%;
            box-sizing: border-box;
            padding: 12px;
            margin: 6px 0;
            border: 1px solid #e6a5d8;
            border-radius: 14px;
            background: #fff0fa;
            color: #593650;
        `;
    });

    cajita.querySelector("#entrarFarolitos")
        .onclick = entrarFarolitos;

    cajita.querySelector("#enviarFarolito")
        .onclick = enviarFarolito;

    cajita.querySelector("#salirFarolitos")
        .onclick = async () => {
            try {
                await signOut(auth);
            } catch (error) {
                mensaje("No se pudo cerrar la sesión.");
            }
        };

    actualizarAcceso();
}

function mensaje(texto) {
    const elemento = document.getElementById(
        "mensajeFarolito"
    );

    if (elemento) elemento.textContent = texto;
}

/* INICIAR SESIÓN */

async function entrarFarolitos() {
    const correo = document.getElementById(
        "correoFarolitos"
    ).value.trim();

    const clave = document.getElementById(
        "claveFarolitos"
    ).value;

    if (!correo || !clave) {
        mensaje("Completa tus datitos, mi amor. 💗");
        return;
    }

    mensaje("Abriendo nuestro cielito... 🌙");

    try {
        await signInWithEmailAndPassword(
            auth, correo, clave
        );

        const campo = document.getElementById(
            "claveFarolitos"
        );

        if (campo) campo.value = "";

    } catch (error) {
        mensaje("Error de Firebase: " + error.code);
    }
}

onAuthStateChanged(auth, cuenta => {
    usuario = cuenta;
    actualizarAcceso();
});

function actualizarAcceso() {
    const acceso = document.getElementById(
        "accesoFarolitos"
    );

    const privado = document.getElementById(
        "farolitosPrivados"
    );

    if (!acceso || !privado) return;

    acceso.hidden = Boolean(usuario);
    privado.hidden = !usuario;

    if (dejarDeEscuchar) {
        dejarDeEscuchar();
        dejarDeEscuchar = null;
    }

    const lista = document.getElementById(
        "listaFarolitos"
    );

    lista.textContent = "";

    if (usuario) {
        mensaje("Bienvenido a nuestro cielito. 💗");
        escucharFarolitos();
    } else {
        mensaje("Nuestro rinconcito te espera. 🌙");
    }
}

/* RECIBIR DESEOS EN TIEMPO REAL */

function escucharFarolitos() {
    const consulta = query(
        collection(db, "farolitos"),
        orderBy("fecha", "desc")
    );

    dejarDeEscuchar = onSnapshot(
        consulta,
        resultado => {
            const lista = document.getElementById(
                "listaFarolitos"
            );

            if (!lista || !usuario) return;

            lista.textContent = "";

            if (resultado.empty) {
                lista.textContent =
                    "Todavía no hay deseítos. 💗";
            }

            resultado.forEach(documento => {
                const datos = documento.data();

                const p = document.createElement("p");
                const autor = document.createElement("strong");

                autor.textContent =
                    datos.autor === usuario.uid
                    ? "💗 Tú"
                    : "💕 Tu amorcito";

                p.appendChild(autor);
                p.appendChild(document.createElement("br"));

                p.appendChild(
                    document.createTextNode(
                        "🏮 " + datos.deseo
                    )
                );

                if (datos.fecha) {
                    const fecha = document.createElement("small");

                    fecha.textContent = datos.fecha
                        .toDate()
                        .toLocaleString("es-MX");

                    p.appendChild(document.createElement("br"));
                    p.appendChild(fecha);
                }

                lista.appendChild(p);
            });
        },
        error => {
            mensaje("No pudimos cargar los deseos. Revisa tu conexión o tus permisos.");
        }
    );
}

/* MANDAR UN FAROLITO A LAS ESTRELLAS */

async function enviarFarolito() {
    if (!usuario) return;

    const entrada = document.getElementById(
        "deseoPersonal"
    );

    const boton = document.getElementById(
        "enviarFarolito"
    );

    const deseo = entrada.value.trim();

    if (!deseo) {
        entrada.focus();
        return;
    }

    boton.disabled = true;

    mensaje("Enviando tu deseíto... 🏮");

    try {
        await addDoc(collection(db, "farolitos"), {
            autor: usuario.uid,
            deseo: deseo,
            fecha: serverTimestamp()
        });

        if (!entrada.isConnected) return;

        entrada.value = "";

        const farolito = document.createElement("div");

        farolito.className = "farolitoVolador";

        farolito.style.left =
            (10 + Math.random() * 75) + "vw";

        document.body.appendChild(farolito);

        setTimeout(() => farolito.remove(), 5000);

        mensaje(
            "Tu deseíto ya está viajando hacia las estrellas. 💗"
        );

    } catch (error) {
        mensaje("No se pudo enviar tu deseíto. Inténtalo nuevamente.");
    } finally {
        boton.disabled = false;
    }
}

/* DETECTAR CUANDO ENTRAMOS A NUESTRO CIELITO */

const observador = new MutationObserver(
    prepararFarolitos
);

observador.observe(
    document.getElementById("app"),
    {
        childList: true,
        subtree: true
    }
);

prepararFarolitos();
