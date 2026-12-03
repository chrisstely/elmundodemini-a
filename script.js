const app = document.querySelector('#app');

let progress = 0;

try {
    progress = Math.min(4, Math.max(0,
        Math.floor(Number(localStorage.getItem('dyanaHeartV5'))) || 0
    ));
} catch (e) {}

let timer = 0;
let spawn = 0;
let move = 0;
let mode = 0;
let round = 0;
let mazeDir = null;
let jump = () => {};
let walk = () => {};

const names = [
    'Atrapa mi amor',
    'Saltos de amor',
    'Nuestros recuerdos',
    'El camino hacia ti'
];

const pics = [
    'chiikawa',
    'usagi',
    'hachiware',
    'marceline'
];

function pic(n, cls = 'hero') {
    return `<img class="${cls}" src="${n}.jpg" alt="${n}">`;
}

function frame(fn) {
    let r = round;
    let last = performance.now();

    function tick(t) {
        if (r !== round) return;

        let dt = Math.min(40, t - last) / 20;
        last = t;

        fn(dt, t);

        if (r === round) {
            timer = requestAnimationFrame(tick);
        }
    }

    timer = requestAnimationFrame(tick);
}

function stop() {
    document.body.classList.remove('world', 'letter-world');
    cancelAnimationFrame(timer);
    clearInterval(spawn);
    mazeDir = null;
    move = 0;
    mode = 0;
    round++;
}

function hearts() {
    return '💗'.repeat(progress) + '🤍'.repeat(4 - progress);
}

/* MENÚ PRINCIPAL */

function home() {
    stop();
    document.body.classList.add('world');

    app.innerHTML = `
        ${pic('chiikawa')}

        <p>✨ Una aventura hecha con amor ✨</p>

        <h1>𓆩♡𓆪 El mundito de mi niña 𓆩♡𓆪</h1>
        <p>
            Holaaaa, mi niña hermosa. 💗
            Preparé esta sorpresita especialmente para ti.
            Quiero que sientas mi amor en cada pedacito
            de esta aventura.
        </p>

        <p>Para mi personita favorita, Dyana. 💕</p>

        <button class="wide" onclick="menu()">
          𓆩♡𓆪 Entrar a mi mundito 𓆩♡𓆪 
        </button>

        <button onclick="music()">♫ Música</button>
    `;
}

function menu() {
    stop();
    document.body.classList.add('world');

    app.innerHTML = `
        <h1>¿Lista para tu aventurita, mi amor? 𓆩♡𓆪</h1>

        <p>
            <p>
    Imagínate que estoy a tu ladito,
    tomándote de la manita y acompañándote
    en cada misión. 💗💕
        </p>
        </p>

        <div class="hearts">${hearts()}</div>
    ` + names.map((n, i) => `
        <button class="wide"
            ${i > progress ? 'disabled' : ''}
            onclick="start(${i})">

            ${i + 1}. ${n}
            ${i < progress ? '💗' : i > progress ? '🔒' : '✨'}

        </button>
    `).join('') +

    (progress === 4
        ? '<button onclick="finale()">Abrir mi cartita 💌</button>'
        : '') +

    '<button onclick="home()">Inicio</button>';
}

/* CELEBRACIONES */

function win(i) {
    if (i > progress) return;

    stop();
    progress = Math.max(progress, i + 1);

    try {
        localStorage.setItem('dyanaHeartV5', progress);
    } catch (e) {}

    document.body.classList.add('world');

    const titles = [
        '¡LO LOGRASTEEEE, MI AMOR! 💗',
        '¡Estoy muy orgulloso de ti, mi vida! 💕',
        '¡Qué inteligente es mi niña hermosa! 💗',
        '¡VEN A MIS BRACITOOOOOS! 🫂💗'
    ];

    const messages = [
        'Cómo quisiera estar ahí contigo, abrazarte y darte un besito en la frente. Te amoooo, mi niña preciosa. 💗',

        'Saltaría todos los obstáculos del mundo con tal de llegar a tus brazos, mi amorcito. 💕',

        'Qué bonito será cuando podamos recordar todas estas sorpresitas mientras estamos abrazaditos. 💞',

        'No importa cuántas vueltas dé la vida, siempre quiero encontrar el camino hacia ti, mi reina hermosa. 🫂💗'
    ];

    app.innerHTML = `
        ${pic(pics[i])}

        <h1>${titles[i]}</h1>

        <div class="hearts">${hearts()}</div>

        <p>${messages[i]}</p>

        <button onclick="${progress === 4 ? 'finale' : 'menu'}()">
            Continuar, mi amor 💗
        </button>
    `;

    confetti();
}

function confetti() {
    document.querySelectorAll('.conf').forEach(e => e.remove());

    const symbols = ['💗', '💕', '💖', '🫂', '💞'];
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < 15; i++) {
        const e = document.createElement('span');

        e.className = 'conf';
        e.textContent = symbols[i % symbols.length];
        e.style.left = Math.random() * 100 + 'vw';
        e.style.fontSize = 18 + Math.random() * 12 + 'px';
        e.style.animationDelay = Math.random() * 0.3 + 's';

        fragment.append(e);

        setTimeout(() => e.remove(), 3600);
    }

    document.body.append(fragment);
}

/* INICIAR MISIONES */

function start(i) {
    if (!Number.isInteger(i) || i < 0 || i > 3 || i > progress) {
        return;
    }

    stop();

    [catcher, runner, memory, maze][i]();
}

let lastTalk = 0;

function talk(msg, force = false) {
    let e = document.querySelector('#liveLove');

    if (e && (force || Date.now() - lastTalk > 1800)) {
        e.textContent = msg;
        lastTalk = Date.now();
    }
}

function shell(i, body) {
    lastTalk = 0;

    const greetings = [
        'Holaaaa, mi niña hermosa. Atrapa los corazoncitos que te mando. Cada uno representa un besito que quisiera darte. 💗',

        'Mi princesita, imagínate que estoy a tu ladito, tomándote de la manita y echándote porras. 💕',

        'Mi amorcito, encuentra las parejitas. Ojalá algún día podamos crear muchísimos recuerdos bonitos juntitos. 💞',

        'Mi vida, aunque tuviera que recorrer mil laberintos, siempre buscaría el caminito que me lleve a tus brazos. 💗'
    ];

    app.innerHTML = `
        <h1>${names[i]} 💗</h1>

        <p class="love-note">${greetings[i]}</p>

        ${body}

        <div class="love-note"
            id="liveLove"
            aria-live="polite"
            style="min-height:3.5em;margin:12px 0">

            Aquí estoy contigo, mi amorcito. 💗

        </div>

        <button onclick="menu()">Volver al menú</button>
    `;
}

/* NIVEL 1: ATRAPAR CORAZONES */

function catcher() {
    mode = 1;

    shell(0, `
        <p>Atrapa 20 corazones y esquiva las nubes ☁️</p>

        <h2 id="score">0 / 20</h2>

        <div id="field">
            <img id="actor" src="chiikawa.jpg">
        </div>

        <button id="left">⬅️</button>
        <button id="right">➡️</button>
    `);

    let f = document.querySelector('#field');
    let a = document.querySelector('#actor');

    let x = (f.clientWidth - 58) / 2;
    let n = 0;

    const messages = [
        'VAMOOOOS, MI AMORCITOOOO. Tú puedes, mi vida. 💗',
        'Si estuviera contigo, te daría un besito por cada corazón. 💕',
        'Cómo quisiera abrazarte en este momentito, mi cielo. 🫂💗',
        'Cada día encuentro más razones para enamorarme de ti. 💞',
        'Ya falta poquito, mi niña preciosa. Te amoooo. 💗'
    ];

    for (let [id, d] of [['left', -1], ['right', 1]]) {
        let b = document.getElementById(id);

        b.onpointerdown = e => {
            b.setPointerCapture(e.pointerId);
            move = d;
        };

        b.onpointerup =
        b.onpointercancel =
        b.onlostpointercapture = () => move = 0;
    }

    spawn = setInterval(() => {
        let h = document.createElement('span');

        h.className = 'fall';
        h.textContent = Math.random() < .23 ? '☁️' : '💗';

        h.style.left = Math.random() * (f.clientWidth - 30) + 'px';
        h.style.top = '-30px';

        f.append(h);
    }, 480);

    frame(dt => {
        x = Math.max(
            0,
            Math.min(f.clientWidth - 58, x + move * 5 * dt)
        );

        a.style.transform = `translateX(${x}px)`;

        for (let h of f.querySelectorAll('.fall')) {
            let y = Number(h.dataset.y || -30) + (3.2 + n * .13) * dt;

            h.dataset.y = y;
            h.style.transform = `translateY(${y + 30}px)`;

            let hx = parseFloat(h.style.left);

            if (
                hx < x + 58 &&
                hx + 30 > x &&
                y + 30 > f.clientHeight - 66 &&
                y < f.clientHeight - 8
            ) {
                h.remove();

                if (h.textContent === '☁️') {
                    n = Math.max(0, n - 2);

                    talk(
                        'Ayyyy, mi niña, no pasa nada. Ven a mis bracitos y volvemos a intentarlo. 🫂💗',
                        true
                    );
                } else {
                    n++;

                    if (n % 4 === 0) {
                        talk(messages[(n / 4 - 1) % messages.length]);
                    }
                }

                document.querySelector('#score').textContent =
                    n + ' / 20';

                if (n >= 20) {
                    win(0);
                    return;
                }

            } else if (y > 300) {
                h.remove();
            }
        }
    });
}

/* NIVEL 2: SALTOS DE AMOR */

function runner() {
    mode = 2;

    shell(1, `
        <p>Salta 15 obstáculos para llegar a Jake.</p>
        <p class="small">Si chocas, pierdes un punto.</p>

        <h2 id="score">0 / 15</h2>

        <div id="field">
            <img id="actor" src="usagi.jpg">

            <span id="flower"
                style="position:absolute;bottom:8px;font-size:32px">
                🌷
            </span>
        </div>

        <button onclick="jump()">Saltar 🐰</button>
    `);

    let f = document.querySelector('#field');
    let a = document.querySelector('#actor');
    let o = document.querySelector('#flower');

    let x = f.clientWidth;
    let y = 0;
    let v = 0;
    let n = 0;
    let hit = false;

    a.style.left = '25px';

    const messages = [
        '¡Esoooo, mi princesita! Qué bonito sería celebrar cada saltito contigo. 💗',

        'Quisiera estar cerquita de ti, haciéndote reír con mis ocurrencias. 💕',

        'Tú puedes, mi cielo. Imagínate que te estoy abrazando. 🫂💗',

        'Cada obstáculo superado nos acerca a nuestra sorpresita. 💞',

        'Te amoooo, mi niña hermosa. Ya casi llegamos. 💗'
    ];

    jump = () => {
        if (y === 0) v = 14;
    };

    frame(dt => {
        y = Math.max(0, y + v * dt);
        v = y === 0 ? 0 : v - .65 * dt;

        a.style.transform = `translateY(${-y}px)`;

        x -= (3.5 + n * .13) * dt;

        o.style.left = '0px';
        o.style.transform = `translateX(${x}px)`;

        if (x < 83 && x + 30 > 25 && y < 32) {
            hit = true;
        }

        if (x < -35) {
            if (!hit) {
                n++;

                if (n % 3 === 0) {
                    talk(messages[(n / 3 - 1) % messages.length]);
                }

            } else {
                n = Math.max(0, n - 1);

                talk(
                    'Ayyyy, mi amorcito. JSJSJS. No pasa nada, yo sigo aquí contigo. 🫂💕',
                    true
                );
            }

            document.querySelector('#score').textContent =
                n + ' / 15';

            if (n === 15) {
                win(1);
                return;
            }

            x = f.clientWidth + 40 + Math.random() * 110;

            o.textContent = ['🌷', '🍄', '🌵'][
                Math.floor(Math.random() * 3)
            ];

            hit = false;
        }
    });
}

/* NIVEL 3: MEMORIA */

function memory() {
    shell(2, `
        ${pic('hachiware')}

        <p>Encuentra las 10 parejas.</p>

        <p id="attempt">Intentos: 0</p>

        <div class="grid" id="cards"></div>
    `);

    let deck = [
        '💗', '🌷', '⭐', '🐰', '🍓',
        '🎀', '🌙', '🦋', '🍒', '🌈'
    ];

    deck = [...deck, ...deck];

    for (let i = deck.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));

        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    let first = null;
    let lock = false;
    let n = 0;
    let attempt = 0;
    let r = round;

    const messages = [
        'Qué inteligente es mi niña hermosa. 💗',

        '¿Te imaginas todos los recuerdos bonitos que nos faltan por crear? 💕',

        'Quiero compartir contigo hasta los momentos más pequeñitos de mi vida. 💞',

        'Me encantas, mi cielo. Muchísimo más de lo que imaginas. 💗',

        'Ojalá pronto podamos jugar abrazaditos. 🫂💕'
    ];

    deck.forEach(s => {
        let b = document.createElement('button');

        b.className = 'tile';
        b.textContent = '?';

        document.querySelector('#cards').append(b);

        b.onclick = () => {
            if (lock || b === first || b.disabled) return;

            b.textContent = s;

            if (!first) {
                first = b;
                return;
            }

            document.querySelector('#attempt').textContent =
                'Intentos: ' + (++attempt);

            if (first.textContent === s) {
                first.disabled = true;
                b.disabled = true;
                first = null;

                n++;

                if (n === 10) {
                    win(2);
                } else {
                    talk(messages[(n - 1) % messages.length]);
                }

            } else {
                talk(
                    'No te preocupes, mi vida. Tómate tu tiempito, aquí estoy contigo. 💗'
                );

                lock = true;

                let old = first;

                setTimeout(() => {
                    if (round !== r) return;

                    old.textContent = '?';
                    b.textContent = '?';

                    first = null;
                    lock = false;
                }, 750);
            }
        };
    });
}

/* NIVEL 4: LABERINTO */

function maze() {
    mode = 4;

    shell(3, `
        <p>Recoge las tres llaves 🔑 y encuentra la salida.</p>

        <p id="keys">Llaves: 0 / 3</p>

        <div class="maze" id="maze"></div>

        <div>
            <button onclick="walk(0,-1)">⬆️</button>
        </div>

        <button onclick="walk(-1,0)">⬅️</button>
        <button onclick="walk(0,1)">⬇️</button>
        <button onclick="walk(1,0)">➡️</button>
    `);

    let N = 15;

    let map = Array.from(
        {length: N},
        () => Array(N).fill(1)
    );

    let stack = [[1, 1]];
    let x = 1;
    let y = 1;

    map[1][1] = 0;

    while (stack.length) {
        let [a, b] = stack[stack.length - 1];

        let opts = [
            [2, 0], [-2, 0], [0, 2], [0, -2]
        ].filter(([dx, dy]) =>
            a + dx > 0 &&
            a + dx < N - 1 &&
            b + dy > 0 &&
            b + dy < N - 1 &&
            map[b + dy][a + dx] === 1
        );

        if (!opts.length) {
            stack.pop();
            continue;
        }

        let [dx, dy] = opts[
            Math.floor(Math.random() * opts.length)
        ];

        map[b + dy / 2][a + dx / 2] = 0;
        map[b + dy][a + dx] = 0;

        stack.push([a + dx, b + dy]);
    }

    /* Las llaves nunca aparecen sobre el candado */

    let spots = [];

    for (let j = 1; j < N - 1; j += 2) {
        for (let i = 1; i < N - 1; i += 2) {
            if (
                !(i === 1 && j === 1) &&
                Math.abs(i - 13) + Math.abs(j - 13) > 2
            ) {
                spots.push(i + ',' + j);
            }
        }
    }

    let keys = new Set();

    while (keys.size < 3) {
        keys.add(
            spots.splice(
                Math.floor(Math.random() * spots.length),
                1
            )[0]
        );
    }

    const board = document.querySelector('#maze');

    board.innerHTML = map.map((row, j) =>
        row.map((v, i) => `
            <div class="cell ${v ? 'wall' : ''}">
                ${keys.has(i + ',' + j)
                    ? '🔑'
                    : i === 13 && j === 13
                        ? '🔒'
                        : ''}
            </div>
        `).join('')
    ).join('');

    const cells = [...board.children];

    const player = document.createElement('img');

    player.src = 'chiikawa.jpg';
    player.alt = 'Tú';
    player.className = 'maze-player';

    board.append(player);

    function draw() {
        let c = cells[y * N + x];

        player.style.width = c.offsetWidth + 'px';
        player.style.height = c.offsetHeight + 'px';

        player.style.transform =
            `translate(${c.offsetLeft}px, ${c.offsetTop}px)`;

        document.querySelector('#keys').textContent =
            'Llaves: ' + (3 - keys.size) + ' / 3';
    }

    let last = 0;

    const keyMessages = [
        '¡Esoooo, mi amor! Una llavecita menos y un poquito más cerca de mis brazos. 💗',

        'Ya casi, mi cielo. Cómo quisiera estar esperándote con un abrazo de verdad. 🫂💕',

        '¡LO LOGRASTEEEE! Ahora ven por tu última sorpresita, mi niña preciosa. 💗'
    ];

    walk = (dx, dy) => {
        let a = x + dx;
        let b = y + dy;

        if (map[b]?.[a] !== 0) {
            talk(
                'Por ahí no, mi amorcito. JSJSJS. Busquemos otro caminito juntitos. 💕'
            );

            return;
        }

        /* El candado permite pasar aunque falten llaves */

        if (a === 13 && b === 13 && keys.size) {
            talk(
                'Todavía nos faltan llavecitas, mi vida. Puedes pasar por aquí y seguir buscando. 💗',
                true
            );
        }

        x = a;
        y = b;

        if (keys.delete(x + ',' + y)) {
            cells[y * N + x].textContent = '';

            if (!keys.size) {
                cells[13 * N + 13].textContent = '💗';
            }

            talk(keyMessages[2 - keys.size], true);
        }

        if (x === 13 && y === 13 && !keys.size) {
            win(3);
        } else {
            draw();
        }
    };

    draw();

    const buttons = [...app.querySelectorAll('button')].slice(0, 4);

    const directions = [
        [0, -1], [-1, 0], [0, 1], [1, 0]
    ];

    buttons.forEach((btn, i) => {
        let d = directions[i];

        btn.removeAttribute('onclick');

        btn.onpointerdown = e => {
            e.preventDefault();

            btn.setPointerCapture(e.pointerId);

            mazeDir = d;
            last = performance.now();

            walk(...d);
        };

        btn.onpointerup =
        btn.onpointercancel =
        btn.onlostpointercapture = () => mazeDir = null;

        btn.onclick = e => {
            if (e.detail === 0) walk(...d);
        };
    });

    frame((dt, t) => {
        if (mazeDir && t - last >= 110) {
            last = t;
            walk(...mazeDir);
        }
    });
}

/* FINAL ROMÁNTICO */

function finale() {
    if (progress !== 4) {
        menu();
        return;
    }

    stop();

    document.body.classList.add('world', 'letter-world');

    app.innerHTML = `
        <div class="cast">
            ${['chiikawa', 'usagi', 'hachiware', 'jake', 'marceline']
                .map(n => pic(n, '')).join('')}
        </div>

        <h1>¡Nuestro corazón está completo!</h1>

        <div class="bigheart">💖</div>

        <p>
            Recuperaste cuatro pedacitos de un corazón,
            mi amorcito, pero el mío ya lo tienes
            completito. 💗
        </p>

        <p>
            Antes de que te vayas, tengo algo muy especial
            que quiero decirte.
        </p>

        <button class="envelope" onclick="openLetter()">
            💌 Abrir mi cartita
        </button>

        <button onclick="menu()">Volver al menú</button>
    `;

    confetti();
}

/* CARTA PARA DYANA */

const LETTER = [
    "Holaaaaaa, mi amorcitoooo. 💗💕",

    "¡Lo lograste, mi niña hermosa!",

    "Primero que nada, ven acá, que te mereces un abracito enorme y muchísimos besitos. 🫂💗",

    "¿Te gustó tu sorpresita, mi vida?",

    "Espero que sí, porque mientras hacía este jueguito me imaginaba tu carita, tus ojitos y esa sonrisita hermosa que tanto me encanta.",

    "¿Estuvo difícil el laberinto? JSJSJS, perdóname, mi amorcito, pero tenía que hacerte sufrir tantito antes de consentirte mucho. 💕",

    "Ahora sí, tengo algo importante que decirte...",

    "¡QUE TE AMOOOOOO DEMASIADOOOO! 💗💕💗",

    "Ayyyy, mi niña preciosa, cómo quisiera estar a tu ladito, molestarte con mis ocurrencias, abrazarte de la nada, darte besitos en la frente y quedarme mirando tu carita hermosa.",

    "Quisiera poder decirte «ven, mi amor» y que la distancia desapareciera por un ratito.",

    "Pero mientras llega el día en que podamos estar juntitos, voy a seguir buscando maneras de consentirte y hacerte sentir todo mi amor. 💗",

    "Porque me encantas, mi vida.",

    "Me encanta hablar contigo, compartir mis días contigo, hacerte reír y hasta decirte mis tonterías.",

    "Me encanta saber que tengo una personita tan especial a quien dedicarle todas estas cositas.",

    "Y quiero que recuerdes algo, mi cielo...",

    "No tienes que ganar ningún videojuego ni superar ningún laberinto para tener mi corazón.",

    "Ese ya es tuyo completito. 💞",

    "Ahora cierra tus ojitos un momentito.",

    "Imagínate que estoy detrás de ti, abrazándote muy fuerte y diciéndote al oído:",

    "Te amo, mi niña hermosa. 💗",

    "Te amo, mi chiquita preciosa. 💕",

    "Te amo, mi princesita consentida. 💗",

    "Te amo cuando estás feliz y cuando necesitas mis abracitos. 🫂💞",

    "Te amo cuando estamos hablando y también cuando te extraño en silencio. 💗",

    "Te amo incluso cuando no encuentro suficientes palabras para explicarte cuánto. 💕",

    "Y si algún día tienes un día feíto, quiero que recuerdes que aquí tienes a tu noviecito, con muchas ganas de escucharte, acompañarte y llenarte de amor.",

    "Ojalá algún día podamos despertar juntitos, preparar algo rico, ver caricaturas abrazaditos y hacer todas esas pequeñas cositas que ahora tanto deseamos.",

    "No sabes la ilusión que me hace imaginar esos momentos contigo, mi reina hermosa. 💗",

    "Gracias por existir, por formar parte de mis días y por darme tantas ganas de hacerte feliz.",

    "De todos los regalos que podría hacerte, ninguno sería suficiente para representar todo lo que siento por ti.",

    "Pero prometo seguir intentándolo, mi amorcito.",

    "Y bueno... antes de que te vayas, te faltan tus besitos.",

    "Muaaaaak. Muaaaaak. MUAAAAAAAK.",

    "Y otro abracito porque sí. 🫂💗",

    "TE AMOOOOOO MUCHISISISISÍSIMO, MI DYANA HERMOSAAAA. 💗💕💗💕💗",

    "Con todo mi corazoncito,",

    "Tu noviecito enamorado, tu niño consentido y el creador de tus sorpresitas.",

    "P. D.: El videojuego terminó, pero todavía me quedan muchísimas maneras de enamorarte. 💗"
];

/* ABRIR LA CARTA SIN RETRASOS */

function openLetter() {
    if (progress !== 4) return;

    stop();

    document.querySelectorAll('.conf').forEach(e => e.remove());

    document.body.classList.add('world', 'letter-world');

    app.innerHTML = `
        <article class="letter">

            <button class="bigheart touchheart"
                onclick="affection('heart')"
                aria-label="Toca mi corazón">
                💗
            </button>

            <h1>Para mi pastelito de vainilla precioso. 💗</h1>

            <div id="lettertext">
                ${LETTER.map(texto => `<p>${texto}</p>`).join('')}
            </div>

            <div class="signature">💗💕💗</div>

        </article>

        <div class="cast">
            ${['chiikawa', 'usagi', 'hachiware', 'jake', 'marceline']
                .map(n => pic(n, '')).join('')}
        </div>

        <button onclick="affection('hug')">
            Quiero un abracito 🫂
        </button>

        <button onclick="affection('kiss')">
            Dame besitos 💕
        </button>

        <p class="love-note" id="affection" aria-live="polite">
            Siempre estoy pensando en ti, mi amor. 💗
        </p>

        <button onclick="menu()">
            Volver a nuestras aventuras
        </button>
    `;

    window.scrollTo(0, 0);
}

/* ABRAZOS Y BESITOS INTERACTIVOS */

const affectionIndex = {
    hug: 0,
    kiss: 0,
    heart: 0
};

function affection(kind) {
    const messages = {
        hug: [
            'Ven a mis bracitos, mi vida. Quisiera abrazarte hasta que se nos olvide la distancia. 🫂💗',

            'Imagínate que te abrazo muy fuerte mientras acaricio tu cabecita y te digo cuánto te amo. 🫂💕',

            'Si pudiera pedir un deseo en este momentito, sería tenerte aquí conmigo. 💗',

            'Qué bonito sería quedarnos abrazaditos sin tener que despedirnos. 🫂💞',

            'Aquí tienes otro abracito de tu noviecito, mi niña preciosa. 🫂💗'
        ],

        kiss: [
            'Muaaaaak. Un besito en tu frentecita para recordarte lo especial que eres para mí. 💗',

            'Quisiera acariciar tu carita hermosa y darte un besito mientras te digo que te amo. 💕',

            'Un besito en cada cachetito de mi niña consentida. Muaaaaak. 💗',

            'Si estuvieras aquí, te llenaría de besitos mientras te abrazo muy fuerte. 🫂💞',

            'MUAAAAAAAK. Te amoooo, mi reina hermosa. 💗💕'
        ],

        heart: [
            'Este corazoncito tiene tu nombre, mi vida. 💗',

            'No importa cuántos kilómetros nos separen, mi corazón siempre te busca a ti. 💞',

            'Me encantas hoy, mañana y cada día un poquito más. 💕',

            'Mi lugar favorito sería cualquier lugar donde pudiera estar contigo. 🫂💗',

            'TE AMOOOOOO, MI DYANA HERMOSAAAA. 💗💕💗'
        ]
    };

    let el = document.querySelector('#affection');

    if (el && messages[kind]) {
        let index = affectionIndex[kind]++ % messages[kind].length;

        el.textContent = messages[kind][index];
    }

    confetti();
}

/* CONTROLES DE COMPUTADORA */

document.addEventListener('keydown', e => {
    if (
        mode &&
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space']
            .includes(e.code)
    ) {
        e.preventDefault();
    }

    if (mode === 1) {
        if (e.key === 'ArrowLeft') move = -1;
        if (e.key === 'ArrowRight') move = 1;
    }

    if (mode === 2) {
        if (e.code === 'Space' || e.key === 'ArrowUp') {
            jump();
        }
    }

    if (mode === 4) {
        let d = {
            ArrowLeft: [-1, 0],
            ArrowRight: [1, 0],
            ArrowUp: [0, -1],
            ArrowDown: [0, 1]
        }[e.key];

        if (d && !e.repeat) {
            mazeDir = d;
            walk(...d);
        }
    }
});

document.addEventListener('keyup', e => {
    if (e.key.startsWith('Arrow')) {
        move = 0;
        mazeDir = null;
    }
});

window.addEventListener('blur', () => {
    move = 0;
    mazeDir = null;
});

/* REPRODUCTOR MUSICAL */

const canciones = [
    {
        nombre: "Recess",
        artista: "Melanie Martinez",
        archivo: "recess.mp3"
    },
    {
        nombre: "Cherry Waves",
        artista: "Deftones",
        archivo: "cherry-waves.mp3"
    },
    {
        nombre: "Entombed",
        artista: "Deftones",
        archivo: "entombed.mp3"
    },
    {
        nombre: "I Think About You All the Time",
        artista: "Deftones",
        archivo: "i-think-about-you-all-the-time.mp3"
    }
];

const cancionCarta = {
    nombre: "Training Wheels",
    artista: "Melanie Martinez",
    archivo: "training-wheels.mp3"
};

let cancionActual = 0;
let enCarta = false;
let tiempoGuardado = 0;
let estabaSonando = false;

const reproductor = new Audio();

reproductor.volume = 0.35;
reproductor.preload = "metadata";

const panelMusical = document.createElement("div");

panelMusical.id = "panelMusical";

panelMusical.innerHTML = `
    <details>
        <summary>🎵 Musiquita para  ti, mi amor 💗</summary>

        <div class="contenidoMusical">

            <div class="discoMusical">💿</div>

            <strong id="nombreCancion"></strong>

            <small id="artistaCancion"></small>

            <div class="controlesMusicales">

                <button id="musicaAnterior"
                    onclick="anteriorCancion()">⏮</button>

                <button id="botonMusica"
                    onclick="music()">▶</button>

                <button id="musicaSiguiente"
                    onclick="siguienteCancion()">⏭</button>

            </div>

            <div class="volumenMusical">
                🔊
                <input type="range"
                    min="0"
                    max="100"
                    value="35"
                    aria-label="Volumen"
                    oninput="reproductor.volume = this.value / 100">
            </div>

            <small id="estadoMusica">
                Tus cancioncitas favoritas, mi vida. 💕
            </small>

        </div>
    </details>
`;

document.body.appendChild(panelMusical);

function actualizarReproductor() {

    const cancion = enCarta
        ? cancionCarta
        : canciones[cancionActual];

    document.getElementById("nombreCancion")
        .textContent = cancion.nombre;

    document.getElementById("artistaCancion")
        .textContent = cancion.artista;

    document.getElementById("musicaAnterior")
        .disabled = enCarta;

    document.getElementById("musicaSiguiente")
        .disabled = enCarta;
}

function cargarCancion() {

    reproductor.src = enCarta
        ? cancionCarta.archivo
        : canciones[cancionActual].archivo;

    reproductor.loop = enCarta;

    actualizarReproductor();
}

function reproducir() {

    reproductor.play().catch(() => {

        document.getElementById("estadoMusica")
            .textContent =
            "Presiona ▶ para escuchar la musiquita 💗";

    });
}

function music() {

    panelMusical.querySelector("details").open = true;

    if (reproductor.paused) {
        reproducir();
    } else {
        reproductor.pause();
    }
}

function siguienteCancion() {

    if (enCarta) return;

    cancionActual =
        (cancionActual + 1) % canciones.length;

    cargarCancion();
    reproducir();
}

function anteriorCancion() {

    if (enCarta) return;

    cancionActual =
        (cancionActual - 1 + canciones.length)
        % canciones.length;

    cargarCancion();
    reproducir();
}

function musicaCarta() {

    if (enCarta) return;

    tiempoGuardado = reproductor.currentTime || 0;
    estabaSonando = !reproductor.paused;

    enCarta = true;

    cargarCancion();
    reproducir();
}

function salirMusicaCarta() {

    if (!enCarta) return;

    enCarta = false;

    cargarCancion();

    try {
        reproductor.currentTime = tiempoGuardado;
    } catch (e) {}

    if (estabaSonando) {
        reproducir();
    }
}

reproductor.addEventListener("play", () => {

    document.getElementById("botonMusica")
        .textContent = "⏸";

    document.getElementById("estadoMusica")
        .textContent = enCarta
        ? "Una cancioncita especial para tu cartita 💌"
        : "Escuchando juntitos, mi amor. 💗";

});

reproductor.addEventListener("pause", () => {

    document.getElementById("botonMusica")
        .textContent = "▶";

});

reproductor.addEventListener("ended", () => {

    if (!enCarta) siguienteCancion();

});

reproductor.addEventListener("error", () => {

    document.getElementById("estadoMusica")
        .textContent = "No se encontró la canción MP3.";

});

/* MÚSICA ESPECIAL PARA LA CARTITA */

const abrirCartaOriginal = openLetter;

openLetter = function () {

    if (progress !== 4) return;

    abrirCartaOriginal();

    musicaCarta();
};

const detenerOriginal = stop;

stop = function () {

    salirMusicaCarta();

    detenerOriginal();
};

/* ABRIR EL VIDEOJUEGO */

cargarCancion();

home();

/* PARA CUANDO ME EXTRAÑES */

const mensajitosAmor = [
    "Ven a mis bracitoooos, mi niña preciosa. 💗",
    "Cierra tus ojitos e imagina que te estoy dando un besito en la frente. 💕",
    "No importa la distancia, mi corazoncito siempre está contigo.",
    "Ojalá pudiera teletransportarme para llenarte de besitos.",
    "Aquí tienes un abracito de emergencia de tu noviecito. 🫂",
    "Eres mi personita favorita de todo el universo.",
    "Te elegiría en esta vida y en todas las demás.",
    "Muak, muak, muaaaaaak. Besitos infinitos para mi niña.",
    "Qué ganas de estar acurrucadito contigo.",
    "Te amoooooo, mi pastelito de vainilla. 💗"
];

let ultimoMensajito = -1;

function rinconAmor() {
    stop();

    document.body.classList.add("world");

    app.innerHTML = `
        <section class="rinconAmor">
            <h1>𓆩♡𓆪 Para cuando me extrañes 𓆩♡𓆪</h1>

            <img class="zarigueyitas"
                 src="zarigueyas.jpg"
                 alt="Crash y Eddie">

            <h2>¿Me extrañas, mi niña preciosa?</h2>

            <p id="mensajitoAmor">
                Toca el corazoncito e imagina que estoy a tu ladito. 💗
            </p>

            <button onclick="darAmorcito()">
                💗 Dame amorcito
            </button>

            <p>Amorcito ilimitado para mi princesita ♡</p>

            <button onclick="menu()">
                Volver a mi mundito
            </button>
        </section>
    `;
}

function darAmorcito() {
    let numero;

    do {
        numero = Math.floor(
            Math.random() * mensajitosAmor.length
        );
    } while (numero === ultimoMensajito);

    ultimoMensajito = numero;

    document.getElementById("mensajitoAmor").textContent =
        mensajitosAmor[numero];

    confetti();
}

const menuAntesDelAmor = menu;

menu = function () {
    menuAntesDelAmor();

    const botonAmor = document.createElement("button");

    botonAmor.textContent = "💗 Para cuando me extrañes";
    botonAmor.onclick = rinconAmor;

    app.appendChild(botonAmor);
};
/* 40 MENSAJITOS EXTRA */

mensajitosAmor.push(
    "Te mando un besito hasta donde estés, mi vida. 💗",
    "Quisiera despertar todos los días a tu ladito.",
    "Eres mi casualidad más bonita.",
    "Mi lugar favorito siempre será entre tus bracitos.",
    "Te extraño hasta cuando acabamos de despedirnos.",
    "Qué bonito es coincidir contigo en esta vida.",
    "Imagínate que estoy acariciando tu cabecita.",
    "Aquí tienes un besito en tu naricita. Muak.",
    "Me encanta ser tu noviecito.",
    "Contigo quiero construir muchísimos recuerdos.",
    "Mi corazoncito tiene tu nombre.",
    "Ojalá pudiera abrazarte en este preciso instante.",
    "Eres mi rayito de sol en los días nublados.",
    "Te mando un abrazo de esos que duran muchísimo.",
    "Hasta la lunita sabe cuánto te amo.",
    "Me haces sonreír con solo pensar en ti.",
    "Quiero compartir mis días más bonitos contigo.",
    "Qué ganas de caminar agarraditos de la manita.",
    "Descansa, mi niña, te mando muchos besitos.",
    "Me encanta escuchar tu vocecita.",
    "Eres mi pensamiento bonito antes de dormir.",
    "Quiero hacerte reír hasta que te duela la pancita.",
    "Te guardo un millón de besitos para cuando nos veamos.",
    "Eres mi florecita preciosa.",
    "Imagínanos acurrucaditos viendo una peliculita.",
    "Siempre tienes un espacio enorme en mi corazón.",
    "Te amo hasta la última estrellita del universo.",
    "Quiero conocer todas tus versiones y seguir amándote.",
    "Aquí tienes otro abracito de emergencia. 🫂",
    "Me encanta compartir mi mundito contigo.",
    "La distancia no me quita las ganas de amarte.",
    "Quiero llenarte esas cachetitos de besitos.",
    "Mi niña bonita, mereces muchísimas cosas lindas.",
    "Eres mi mensajito favorito del día.",
    "Qué bonito poder llamarte mi amor.",
    "Quiero bailar contigo aunque no sepamos bailar.",
    "Te mando un besito por cada estrellita del cielo.",
    "Gracias por existir, mi pastelito precioso.",
    "Tengo tantas ganas de verte y abrazarte.",
    "Te amoooooo infinitamente, mi Dyana hermosa. 💗"
);
/* GENERADOR DE AMORCITO INFINITO */

const apodosInfinitos = [
    "Mi niña preciosa",
    "Mi pastelito de vainilla",
    "Mi princesita hermosa",
    "Mi amorcito chiquito",
    "Mi florecita preciosa",
    "Mi niña de ojitos bonitos",
    "Mi bebita hermosa",
    "Mi solecito",
    "Mi corazoncito",
    "Mi vida entera",
    "Mi cielito precioso",
    "Mi estrellita",
    "Mi dulzura",
    "Mi personita favorita",
    "Mi lunita hermosa",
    "Mi tesorito",
    "Mi chiquitita preciosa",
    "Mi Dyana hermosa",
    "Mi niña consentida",
    "Mi amor bonito"
];

const frasesInfinitas = [
    "quisiera tenerte entre mis bracitos.",
    "ojalá pudiera teletransportarme a tu ladito.",
    "quiero llenarte de besitos toda la vida.",
    "te elegiría en todas las vidas posibles.",
    "me encanta compartir mi vida contigo.",
    "hasta la lunita sabe cuánto te amo.",
    "quisiera estar acariciando tu cabecita.",
    "me haces sonreír con solo pensar en ti.",
    "quiero despertar todos los días a tu lado.",
    "te extraño muchísimo.",
    "quiero vivir aventuras agarradito de tu manita.",
    "eres mi pensamiento más bonito.",
    "quisiera acurrucarme contigo bajo una cobijita.",
    "me encanta imaginar nuestro futuro juntitos.",
    "quiero hacerte sonreír todos los días.",
    "eres una personita muy especial para mí.",
    "me encanta escuchar tu vocecita.",
    "quiero darte todos los abracitos del universo.",
    "qué bonito es haberte encontrado.",
    "me encantaría bailar contigo bajo las estrellas.",
    "quisiera darte un besito en la frente.",
    "me encanta ser tu noviecito.",
    "cuento los días para poder abrazarte.",
    "quiero compartir mis momentos favoritos contigo.",
    "me haces sentir muchísimas cositas bonitas.",
    "quisiera quedarme dormidito entre tus brazos.",
    "quiero seguir creando recuerdos contigo.",
    "eres mi casualidad más bonita.",
    "tengo muchísimas ganas de verte.",
    "me encanta amarte."
];

const cariñitosInfinitos = [
    "Te mando un abracito enorme.",
    "Cierra tus ojitos e imagina que estoy contigo.",
    "Aquí tienes un besito en tu naricita.",
    "Te guardo millones de besitos.",
    "Ven a mis bracitoooos.",
    "Imagínate que estamos acurrucaditos.",
    "Te mando un besito en cada cachetito.",
    "Quisiera tener tu manita entre las mías.",
    "Aquí tienes tu dosis de amorcito.",
    "Te mando todo mi cariño.",
    "Imagínate que te abrazo muy fuerte.",
    "Te mando un besito por cada estrella.",
    "Quiero consentirte muchísimo.",
    "Aquí tienes un abracito de emergencia.",
    "Mi corazoncito está contigo.",
    "Te mando besitos hasta donde estés.",
    "Imagínate que te acaricio tu pelito.",
    "Nunca me cansaré de darte amorcito.",
    "Quiero verte sonreír, mi vida.",
    "Te mando un abrazo de osito."
];

const finalesInfinitos = [
    "Muak, muak, muaaaaaak. 💗",
    "Te amoooooo. 💕",
    "Besitos infinitos. 💗",
    "Muaaaaaak, mi amor. 💋",
    "Te adoro, mi niña. ♡",
    "Abracitos para ti. 🫂",
    "Con todo mi amor. 💌",
    "Te amo hasta las estrellitas. ✨",
    "Muchísimo amorcito para ti. 💗",
    "Tu noviecito te amaaaa. 💕"
];

function elegirAmorcito(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
}

let ultimoAmorcitoInfinito = "";

darAmorcito = function () {
    let mensaje;

    do {
        if (Math.random() < 0.25) {
            mensaje = elegirAmorcito(mensajitosAmor);
        } else {
            mensaje =
                elegirAmorcito(apodosInfinitos) + ", " +
                elegirAmorcito(frasesInfinitas) + " " +
                elegirAmorcito(cariñitosInfinitos) + " " +
                elegirAmorcito(finalesInfinitos);
        }
    } while (mensaje === ultimoAmorcitoInfinito);

       ultimoAmorcitoInfinito = mensaje;

    document.getElementById("mensajitoAmor").textContent =
        mensaje;

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            confetti();
        });
    });
};
/* NUESTRO CIELITO */

function nuestroCielito() {
    stop();

    app.innerHTML = `
        <section class="nuestroCielito">

            <h1>𓆩♡𓆪 Nuestro cielito 𓆩♡𓆪</h1>

            <p class="dedicatoriaCielo">
                Aunque estemos lejitos, mi amor,
                seguimos mirando el mismo cielito.
                Cada estrellita guarda un pedacito
                de todo lo que siento por ti. 💗
            </p>

            <div class="lunitaCielo">🌙</div>

            <div class="personajesCielo">
                <img src="chiikawa.jpg" alt="Chiikawa">
                <img src="hachiware.jpg" alt="Hachiware">
            </div>

            <p>Una cita bajo las estrellas, juntitos tú y yo.</p>

            <button onclick="menu()">
                ♡ Volver a mi mundito
            </button>

        </section>
    `;

    window.scrollTo(0, 0);
}

const menuAntesDelCielito = menu;

menu = function () {
    menuAntesDelCielito();

    const botonCielito = document.createElement("button");

    botonCielito.textContent = "🌙 Nuestro cielito";
    botonCielito.onclick = nuestroCielito;

    app.appendChild(botonCielito);
};
/* DESEITOS BAJO LAS ESTRELLAS */

const deseosCielito = [
    "Deseo que algún día podamos dormir abrazaditos.",
    "Deseo despertar a tu ladito cada mañana.",
    "Deseo que nunca nos falten motivos para sonreír.",
    "Deseo viajar contigo y conocer lugares preciosos.",
    "Deseo darte todos los besitos que tengo guardados.",
    "Deseo que construyamos un hogar llenito de amor.",
    "Deseo contemplar las estrellas agarradito de tu manita.",
    "Deseo seguir enamorándote todos los días.",
    "Deseo que pronto podamos abrazarnos sin despedidas.",
    "Deseo compartir toda una vida contigo. 💗"
];

let ultimoDeseoCielo = -1;

function pedirDeseito() {
    let numero;

    do {
        numero = Math.floor(Math.random() * deseosCielito.length);
    } while (numero === ultimoDeseoCielo);

    ultimoDeseoCielo = numero;

    document.getElementById("deseitoCielo").textContent =
        deseosCielito[numero];

    const estrella = document.createElement("div");
    estrella.className = "estrellaFugazCielo";

    estrella.style.top = (10 + Math.random() * 40) + "vh";

    document.body.appendChild(estrella);

    setTimeout(() => estrella.remove(), 1500);
}

const cielitoAntesDeDeseos = nuestroCielito;

nuestroCielito = function () {
    cielitoAntesDeDeseos();

    const cajita = document.createElement("div");

    cajita.className = "cajitaDeseos";

    cajita.innerHTML = `
        <h2>✧ Nuestros deseítos ✧</h2>

        <p id="deseitoCielo">
            Pidamos un deseíto juntitos, mi amor.
        </p>

        <button onclick="pedirDeseito()">
            🌠 Pide un deseíto conmigo
        </button>
    `;

    const seccion = document.querySelector(".nuestroCielito");

    seccion.insertBefore(cajita, seccion.lastElementChild);
};
/* NUESTRA CONSTELACION */

const puntosConstelacion = [
    [150, 180], [105, 145],
    [65, 110], [55, 75],
    [85, 48], [125, 55],
    [150, 80], [175, 55],
    [215, 48], [245, 75],
    [235, 110], [195, 145]
];

let estrellasEncendidas = new Set();

function dibujarConstelacion() {
    const cielo = document.getElementById("constelacionCielo");

    if (!cielo) return;

    cielo.innerHTML = puntosConstelacion.map((p, i) => {
        const siguiente = (i + 1) % puntosConstelacion.length;

        if (
            estrellasEncendidas.has(i) &&
            estrellasEncendidas.has(siguiente)
        ) {
            return `<line
                x1="${p[0]}" y1="${p[1]}"
                x2="${puntosConstelacion[siguiente][0]}"
                y2="${puntosConstelacion[siguiente][1]}"
                stroke="#ffb5e5"
                stroke-width="2"
            />`;
        }

        return "";
    }).join("");

    puntosConstelacion.forEach((p, i) => {
        cielo.innerHTML += `
            <g onclick="encenderEstrellita(${i})"
               style="cursor:pointer">

                <circle cx="${p[0]}" cy="${p[1]}"
                    r="17" fill="transparent"/>

                <text x="${p[0]}" y="${p[1] + 7}"
                    text-anchor="middle"
                    font-size="25"
                    fill="${estrellasEncendidas.has(i)
                        ? "#fff0ad" : "#9b7ab5"}">
                    ✦
                </text>
            </g>
        `;
    });

    if (estrellasEncendidas.size === 12) {
        cielo.innerHTML += `
            <text x="150" y="120"
                text-anchor="middle"
                font-size="35"
                fill="#ffc4e6">♡</text>
        `;
    }
}

function encenderEstrellita(i) {
    if (estrellasEncendidas.has(i)) return;

    estrellasEncendidas.add(i);

    dibujarConstelacion();

    document.getElementById("mensajeConstelacion").textContent =
        "Estrellitas iluminadas: " +
        estrellasEncendidas.size + "/12";

    if (estrellasEncendidas.size === 12) {
        document.getElementById("mensajeConstelacion").textContent =
            "Aunque estemos lejitos, nuestros corazoncitos siempre estarán unidos. Te amoooooo, mi niña preciosa. 💗";

        confetti();
    }
}

function reiniciarConstelacion() {
    estrellasEncendidas.clear();
    dibujarConstelacion();

    document.getElementById("mensajeConstelacion").textContent =
        "Ilumina nuestras estrellitas, mi amor.";
}

const cielitoAntesDeConstelacion = nuestroCielito;

nuestroCielito = function () {
    cielitoAntesDeConstelacion();

    const cajita = document.createElement("div");

    cajita.className = "cajitaConstelacion";

    cajita.innerHTML = `
        <h2>♡ Nuestra constelación ♡</h2>

        <p>Toca cada estrellita para unir nuestros corazoncitos.</p>

        <svg id="constelacionCielo"
             viewBox="0 0 300 210">
        </svg>

        <p id="mensajeConstelacion"></p>

        <button onclick="reiniciarConstelacion()">
            ✨ Volver a iluminar
        </button>
    `;

    const seccion = document.querySelector(".nuestroCielito");

    seccion.insertBefore(cajita, seccion.lastElementChild);

    reiniciarConstelacion();
};
/* LA LUNITA DE LOS SECRETOS */

const secretosLunita = [
    "A veces sonrío como tontito cuando pienso en ti.",
    "Me encanta cuando me das amorcito de la nada.",
    "Imagino muchísimas veces cómo será nuestro primer abracito.",
    "Quisiera que todas mis noches terminaran a tu ladito.",
    "Tu vocecita es uno de mis sonidos favoritos.",
    "Me hace muchísima ilusión imaginar nuestro futuro.",
    "Hay canciones que escucho y me hacen pensar en ti.",
    "Tengo guardados muchísimos besitos para cuando nos veamos.",
    "Me encanta poder decir que soy tu noviecito.",
    "Quisiera detener el tiempo cuando estamos juntitos.",
    "Eres mi pensamiento favorito antes de dormir.",
    "Me encantaría contemplar la lunita abrazadito contigo.",
    "Quiero seguir sorprendiéndote con detallitos bonitos.",
    "Hasta en mis días más ocupados encuentro tiempo para pensarte.",
    "Mi secreto más bonito es que cada día encuentro otra razón para amarte. 💗"
];

let ultimoSecretoLunita = -1;

function revelarSecretoLunita() {
    let numero;

    do {
        numero = Math.floor(
            Math.random() * secretosLunita.length
        );
    } while (numero === ultimoSecretoLunita);

    ultimoSecretoLunita = numero;

    document.getElementById("secretoLunita").textContent =
        secretosLunita[numero];

    const luna = document.querySelector(".lunitaCielo");

    luna.classList.remove("lunitaBrillante");

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            luna.classList.add("lunitaBrillante");
        });
    });
}

const cielitoAntesDeSecretos = nuestroCielito;

nuestroCielito = function () {
    cielitoAntesDeSecretos();

    const luna = document.querySelector(".lunitaCielo");

    luna.onclick = revelarSecretoLunita;
    luna.setAttribute("role", "button");
    luna.tabIndex = 0;

    luna.onkeydown = function (e) {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            revelarSecretoLunita();
        }
    };

    luna.insertAdjacentHTML("afterend", `
        <div class="cajitaSecretos">
            <h2>🌙 La lunita de los secretos</h2>

            <p id="secretoLunita">
                Toca la lunita, mi amor.
                Tiene unos secretitos que contarte.
            </p>

            <span>✧ ♡ ✧</span>
        </div>
    `);
};
/* FAROLITOS DE AMOR */

let deseosGuardadosCielo = [];

try {
    deseosGuardadosCielo = JSON.parse(
        localStorage.getItem("nuestrosFarolitos") || "[]"
    );

    if (!Array.isArray(deseosGuardadosCielo)) {
        deseosGuardadosCielo = [];
    }
} catch (e) {
    deseosGuardadosCielo = [];
}

function mostrarFarolitos() {
    const lista = document.getElementById("listaFarolitos");

    lista.textContent = "";

    deseosGuardadosCielo.forEach(deseo => {
        const p = document.createElement("p");
        p.textContent = "🏮 " + deseo;
        lista.appendChild(p);
    });
}

function soltarFarolito() {
    const entrada = document.getElementById("deseoPersonal");
    const deseo = entrada.value.trim();

    if (!deseo) {
        entrada.focus();
        return;
    }

    deseosGuardadosCielo.push(deseo);

    try {
        localStorage.setItem(
            "nuestrosFarolitos",
            JSON.stringify(deseosGuardadosCielo)
        );
    } catch (e) {}

    entrada.value = "";

    mostrarFarolitos();

    const farolito = document.createElement("div");

    farolito.className = "farolitoVolador";
    farolito.style.left = (10 + Math.random() * 75) + "vw";

    document.body.appendChild(farolito);

    setTimeout(() => farolito.remove(), 5000);

    document.getElementById("mensajeFarolito").textContent =
        "Tu deseíto ya está viajando hacia las estrellas, mi amor. 💗";
}

const cielitoAntesDeFarolitos = nuestroCielito;

nuestroCielito = function () {
    cielitoAntesDeFarolitos();

    const cajita = document.createElement("div");

    cajita.className = "cajitaFarolitos";

    cajita.innerHTML = `
        <h2>🏮 Nuestros farolitos de amor</h2>

        <p>
            Escribe un deseíto, mi niña.
            Mandémoslo juntitos hacia las estrellas.
        </p>

        <textarea id="deseoPersonal"
            maxlength="300"
            placeholder="Mi deseíto es..."></textarea>

        <button onclick="soltarFarolito()">
            🏮 Soltar mi farolito
        </button>

        <p id="mensajeFarolito">✧ ♡ ✧</p>

        <details>
            <summary>💗 Nuestros deseos guardaditos</summary>
            <div id="listaFarolitos"></div>
        </details>
    `;

    const seccion = document.querySelector(".nuestroCielito");

    seccion.insertBefore(cajita, seccion.lastElementChild);

    mostrarFarolitos();
};
/* CARTITA SECRETA DEL CIELITO */

function abrirCartitaCielo() {
    const carta = document.getElementById("cartitaSecretaCielo");
    carta.hidden = false;
    confetti();
}

const cielitoAntesDeCartita = nuestroCielito;

nuestroCielito = function () {
    cielitoAntesDeCartita();

    const sorpresa = document.createElement("div");
    sorpresa.className = "sorpresaCielo";

    sorpresa.innerHTML = `
        <p>✧ ˚₊‧ 𓆩♡𓆪 ‧₊˚ ✧</p>

        <button class="estrellitaSecreta"
            onclick="abrirCartitaCielo()">
            🌟
        </button>

        <p>♡ Una estrellita guarda un secretito para ti ♡</p>

        <div id="cartitaSecretaCielo" hidden>

            <p>🎀 ⋆｡˚ 💗💕 ˚｡⋆ 🎀</p>

            <h2>𓆩♡𓆪 Mi estrellita favorita 𓆩♡𓆪</h2>

            <p>Para mi princesita preciosa. 💗💕</p>

            <p>Entre todas las estrellitas del universo,
            mis ojitos siempre buscarían la tuya,
            porque tú eres la que ilumina hasta
            mis noches más oscuritas.</p>

            <p>✧ ── 𓆩♡𓆪 ── ✧</p>

            <p>Ojalá pudiera esconderme en un rayito
            de luna, viajar hasta tu ventanita y
            llenarte esa carita hermosa de besitos
            mientras duermes. 💗💕</p>

            <p>Aunque estemos lejitos, mi niña,
            cada estrellita de este cielito lleva
            un abracito mío especialmente para ti.</p>

            <p>☾ ⋆｡𖦹 °✩ ♡ ✩° 𖦹｡⋆ ☽</p>

            <p>Si algún día me extrañas muchísimo,
            mira nuestro cielito y recuerda que
            tienes un noviecito que te ama con
            todo su corazoncito.</p>

            <p>En esta vidita y en todas las demás,
            siempre serás mi personita favorita. 💗💕</p>

            <p>𓆩♡𓆪 Tú y yo, hasta el infinito 𓆩♡𓆪</p>

            <p>Con muchísimo amorcito,<br>
            tu noviecito que te adora. 💗💕</p>

            <p>🎀 ˚₊‧ ♡ ∞ ♡ ‧₊˚ 🎀</p>

        </div>
    `;

    const seccion = document.querySelector(".nuestroCielito");
    seccion.insertBefore(sorpresa, seccion.lastElementChild);
};
/* MUSIQUITA ESPECIAL DE NUESTRO CIELITO */

let musicaCielitoActiva = false;
let estadoMusicaCielito = null;

const cielitoAntesDeMusiquita = nuestroCielito;

nuestroCielito = function () {
    cielitoAntesDeMusiquita();

    estadoMusicaCielito = {
        cancion: cancionActual,
        tiempo: reproductor.currentTime,
        sonando: !reproductor.paused
    };

    musicaCielitoActiva = true;

    reproductor.src = "entombed.mp3";
    reproductor.loop = true;

    actualizarReproductor();
    reproducir();
};

const actualizarAntesDeCielito = actualizarReproductor;

actualizarReproductor = function () {
    actualizarAntesDeCielito();

    if (musicaCielitoActiva) {
        document.getElementById("nombreCancion").textContent =
            "Entombed 🌙";

        document.getElementById("artistaCancion").textContent =
            "Deftones · Nuestro cielito 💗💕";

        document.getElementById("musicaAnterior").disabled = true;
        document.getElementById("musicaSiguiente").disabled = true;
    }
};

const detenerAntesDeCielito = stop;

stop = function () {
    if (musicaCielitoActiva) {
        musicaCielitoActiva = false;

        const estado = estadoMusicaCielito;

        reproductor.pause();

        cancionActual = estado.cancion;

        cargarCancion();

        reproductor.currentTime = estado.tiempo;

        if (estado.sonando) {
            reproducir();
        }

        estadoMusicaCielito = null;

        actualizarReproductor();
    }

    detenerAntesDeCielito();
};
