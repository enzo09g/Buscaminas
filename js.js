const presets = {
    principiante: { columnas: 9, filas: 9, minas: 10 },
    intermedio: { columnas: 16, filas: 16, minas: 40 },
    experto: { columnas: 30, filas: 15, minas: 99 }
};

const juego = {
    minas: 99,
    banderas: 0,
    estado: "Listo",
    segundos: 0,
    tiempoIniciado: false,
    intervaloTiempo: null
};

document.addEventListener('DOMContentLoaded', () => {
    const formulario = document.getElementById('config-form');
    const botonesPreset = Array.from(document.getElementsByClassName('preset-button'));
    const inputs = Array.from(document.getElementsByClassName('inputs'));

    formulario.addEventListener('submit', (evento) => {
        evento.preventDefault();
        crearYVaciarTablero();
    });

    botonesPreset.forEach((boton) => {
        boton.addEventListener('click', () => {
            aplicarPreset(boton.dataset.preset);
            marcarPresetActivo(boton.dataset.preset);
            limpiarMensaje();
            crearYVaciarTablero();
        });
    });

    inputs.forEach((input) => {
        input.addEventListener('input', () => {
            marcarPresetActivo();
            limpiarMensaje();
            detenerTiempo();
            prepararHud(tomarNumeros(), "Listo");
        });
    });

    crearYVaciarTablero();
})

function crearYVaciarTablero() {
    console.clear()
    const contenedor = document.querySelector('#contenedor');
    contenedor.replaceChildren();
    removerEventosGlobales();

    const numeros = tomarNumeros();
    const resultadoValidacion = validacion(numeros.filas, numeros.columnas, numeros.minas);

    if (resultadoValidacion.ok) {
        const tablero = crearTableroHtml(numeros.filas, numeros.columnas, numeros.minas);
        contenedor.appendChild(tablero)
        limpiarMensaje();
        prepararHud(numeros, "Jugando");
        agregarEventos(numeros);
    } else {
        validacionError(resultadoValidacion.mensaje)
    }

}


function tomarNumeros() {
    let tablero = {
        filas: parseInt(document.getElementById('filas').value, 10),
        columnas: parseInt(document.getElementById('columnas').value, 10),
        minas: parseInt(document.getElementById('minas').value, 10)
    }
    return tablero
}

const crearTableroHtml = (filas, columnas, minas) => {
    let numeroCasilla = 1;
    const tablero = document.createElement('div');
    tablero.classList.add('tablero');
    tablero.setAttribute('role', 'grid');
    tablero.setAttribute('aria-label', `${filas} filas por ${columnas} columnas, ${minas} minas`);

    const arrayMinas = crearYAsignarMinas(filas, columnas, minas);


    for (let x = 1; x <= filas; x++) {
        const fila = crearFila(columnas, numeroCasilla, arrayMinas, filas)
        tablero.appendChild(fila)
        numeroCasilla += parseInt(columnas)
    }

    return tablero;
}

const crearFila = (columnas, numeroCasilla, arrayMinas, filas) => {
    const fila = document.createElement('div');
    fila.classList.add('filas')
    fila.setAttribute('role', 'row');

    for (let i = 1; i <= columnas; i++) {

        const casilla = crearCasilla(numeroCasilla, arrayMinas, columnas, filas)
        numeroCasilla++;
        fila.appendChild(casilla);
    }

    return fila;
}

function asignarPosicion(casilla, numeroCasilla, columnas, filas) {

    const posiciones = crearPosiciones(columnas, filas)

    const posicion = Object.keys(posiciones).find(key => posiciones[key].includes(numeroCasilla));

    if (posicion) {
        casilla.dataset.posicion = posicion;
    }

}

function crearPosiciones(columnasArgumento, filas) {
    let columnas = parseInt(columnasArgumento)
    let todasLasCasillas = [];

    let posicion = {};
    posicion.esquina = [1, columnas, columnas * filas, (columnas * filas) - (columnas - 1)];
    posicion.norte = [];
    posicion.sur = [];
    posicion.oeste = [];
    posicion.este = [];
    posicion.centrales = [];

    for (let i = 1; i <= parseInt(filas) * columnas; i++) {
        todasLasCasillas.push(i)
    }

    for (i = 2; i < columnas; i++) {
        posicion.norte.push(i)
    }

    for (i = posicion.esquina[3] + 1; i < posicion.esquina[2]; i++) {
        posicion.sur.push(i);
    }

    for (i = 1 + columnas; i < posicion.esquina[3]; i += columnas) {
        posicion.oeste.push(i);
    }

    for (i = columnas * 2; i < posicion.esquina[2]; i += columnas) {
        posicion.este.push(i);
    }

    let todoExceptoCentrales = posicion.esquina.concat(posicion.norte, posicion.sur, posicion.oeste, posicion.este)

    posicion.centrales = todasLasCasillas.filter(elemento => !todoExceptoCentrales.includes(elemento));

    return posicion;

}


const crearCasilla = (numeroCasilla, arrayMinas, columnas, filas) => {
    let casilla = document.createElement('div');

    asignarPosicion(casilla, numeroCasilla, columnas, filas);

    arrayMinas.includes(numeroCasilla) ? casilla.dataset.mina = true : casilla.dataset.mina = false;
    casilla.dataset.numero = numeroCasilla
    casilla.classList.add("boton")
    casilla.classList.add("boton_closed")
    casilla.classList.add("casilla")
    casilla.setAttribute('role', 'button');
    casilla.setAttribute('tabindex', '0');
    casilla.setAttribute('aria-label', `Casilla ${numeroCasilla} cerrada`);


    return casilla
}

function crearYAsignarMinas(filas, columnas, numeroDeMinas) {
    const arrayCasillas = crearArrayCasillas(filas, columnas);

    return asignarMinas(arrayCasillas, numeroDeMinas);
}

function crearArrayCasillas(filas, columnas) {

    const casillasTotales = filas * columnas;
    let casillas = [];

    for (let i = 0; i < casillasTotales; i++) {
        casillas.push(i)
    }

    return casillas;
}

function asignarMinas(arrayCasillas, numeroDeMinas) {
    let arrayMinas = []

    let mina = Math.floor(Math.random() * arrayCasillas.length + 1)

    for (let i = 1; i <= numeroDeMinas; i++) {
        while (arrayMinas.includes(mina)) {
            mina = Math.floor(Math.random() * arrayCasillas.length + 1)
        }
        arrayMinas.push(mina);
    }

    return arrayMinas;
}

const validacion = (filas, columnas, minas) => {
    if (!Number.isInteger(filas) || !Number.isInteger(columnas) || !Number.isInteger(minas)) {
        return { ok: false, mensaje: "Completa filas, columnas y minas con numeros validos." };
    }

    if (filas < 2 || columnas < 2) {
        return { ok: false, mensaje: "El tablero necesita al menos 2 filas y 2 columnas." };
    }

    if (filas > 100 || columnas > 100) {
        return { ok: false, mensaje: "El máximo permitido es 100 filas y 100 columnas." };
    }

    if (minas < 1) {
        return { ok: false, mensaje: "Agrega al menos 1 mina." };
    }

    if (minas >= filas * columnas) {
        return { ok: false, mensaje: "Las minas deben ser menos que la cantidad de casillas." };
    }

    return { ok: true, mensaje: "" };
}

function validacionError(mensaje) {
    mostrarMensaje(mensaje);
    detenerTiempo();
    juego.segundos = 0;
    prepararHud(tomarNumeros(), "Config invalida");
}

function aplicarPreset(nombrePreset) {
    const preset = presets[nombrePreset];
    if (!preset) {
        return;
    }

    document.getElementById('columnas').value = preset.columnas;
    document.getElementById('filas').value = preset.filas;
    document.getElementById('minas').value = preset.minas;
}

function marcarPresetActivo(nombrePreset) {
    const botonesPreset = Array.from(document.getElementsByClassName('preset-button'));

    botonesPreset.forEach((boton) => {
        boton.classList.toggle('is-active', boton.dataset.preset === nombrePreset);
    });
}

function mostrarMensaje(mensaje) {
    const elementoMensaje = document.getElementById('mensaje');
    if (elementoMensaje) {
        elementoMensaje.textContent = mensaje;
    }
}

function limpiarMensaje() {
    mostrarMensaje("");
}

function prepararHud(numeros, estado) {
    juego.minas = Number.isInteger(numeros.minas) ? numeros.minas : 0;
    juego.estado = estado || juego.estado;
    if (estado === "Listo" || estado === "Jugando") {
        detenerTiempo();
        juego.tiempoIniciado = false;
        juego.segundos = 0;
    }
    actualizarHud();
}

function actualizarHud(estado) {
    if (estado) {
        juego.estado = estado;
    }

    juego.banderas = document.getElementsByClassName('boton_flag').length;

    const minas = document.getElementById('hud-minas');
    const banderas = document.getElementById('hud-banderas');
    const restantes = document.getElementById('hud-restantes');
    const tiempo = document.getElementById('hud-tiempo');
    const panel = document.querySelector('.game-panel');

    if (!minas || !banderas || !restantes || !tiempo || !panel) {
        return;
    }

    minas.textContent = juego.minas;
    banderas.textContent = juego.banderas;
    restantes.textContent = juego.minas - juego.banderas;
    tiempo.textContent = String(juego.segundos).padStart(3, "0");

    panel.classList.toggle('is-won', juego.estado === "Ganaste");
    panel.classList.toggle('is-lost', juego.estado === "Perdiste");
}

function iniciarTiempo() {
    if (juego.tiempoIniciado || juego.estado === "Ganaste" || juego.estado === "Perdiste") {
        return;
    }

    juego.tiempoIniciado = true;
    actualizarHud();

    juego.intervaloTiempo = setInterval(() => {
        juego.segundos++;
        actualizarHud();
    }, 1000);
}

function detenerTiempo() {
    if (juego.intervaloTiempo) {
        clearInterval(juego.intervaloTiempo);
        juego.intervaloTiempo = null;
    }
}

function actualizarEtiquetaCasilla(casilla) {
    if (!casilla || !casilla.classList.contains('casilla')) {
        return;
    }

    let estado = "abierta";

    if (casilla.classList.contains('boton_flag')) {
        estado = "marcada con bandera";
    } else if (casilla.classList.contains('boton_closed')) {
        estado = "cerrada";
    } else if (casilla.classList.contains('boton_mine') || casilla.classList.contains('boton_9')) {
        estado = "mina";
    } else if (casilla.dataset.nMinas) {
        estado = `${casilla.dataset.nMinas} minas cercanas`;
    }

    casilla.setAttribute('aria-label', `Casilla ${casilla.dataset.numero} ${estado}`);
}

function removerEventosGlobales() {
    document.removeEventListener('mousedown', eventoDeClicks);
    document.removeEventListener('mouseup', eventoDeClicks);
}

function alternarBandera(casilla) {
    if (!casilla.classList.contains('boton_closed')) {
        return;
    }

    iniciarTiempo();
    casilla.classList.toggle('boton_flag');
    actualizarEtiquetaCasilla(casilla);
    actualizarHud("Jugando");
}

function agregarEventos(numeros) {

    const casillas = Array.from(document.getElementsByClassName('casilla'));
    casillas.forEach(casilla => {
        casilla.addEventListener('click', generarChequeo)
        casilla.addEventListener('mouseout', eventoDeClicks);
        casilla.addEventListener('mouseover', eventoDeClicks);
        casilla.addEventListener('contextmenu', eventoDeClicks);
        casilla.addEventListener('keydown', eventoTecladoCasilla);
    })
    document.addEventListener('mousedown', eventoDeClicks);
    document.addEventListener('mouseup', eventoDeClicks)

    const contenedor = document.getElementById('contenedor');
    contenedor.addEventListener('contextmenu', (evento) => {
        evento.preventDefault();
    })
}

function eventoTecladoCasilla(event) {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        iniciarTiempo();
        chequearAlRededor(null, event.currentTarget);
        actualizarEtiquetaCasilla(event.currentTarget);
        if (juego.estado !== "Ganaste" && juego.estado !== "Perdiste") {
            actualizarHud("Jugando");
        }
    }

    if (event.key.toLowerCase() === "f") {
        event.preventDefault();
        alternarBandera(event.currentTarget);
    }
}

function eventoMouseDown(event, casillas, numeros) {
    if (!event.target.classList.contains('casilla')) {
        return;
    }

    if (event.button == 2 && event.target.classList.contains('boton_closed')) {
        alternarBandera(event.target);
    }

    if (event.button == 0 && !event.target.classList.contains('boton_flag')) {
        iniciarTiempo();
        if (event.target.classList.contains('casilla')) {
            event.target.classList.add('boton_pressed')
        }
        if (!event.target.classList.contains('boton_closed')) {
            let minas = chequearMinas(event.target, casillas, numeros)
            let array = sinMinas(event.target, minas.array)
            marcarCasillasPresionadas(array, "add")
        }
        mouseDown = true;
    }
}

function eventoMouseUp(event, casillas, numeros) {
    mouseDown = false;

    if (!event.target.classList.contains('casilla')) {
        return;
    }

    let minas = chequearMinas(event.target, casillas, numeros)
    let array = sinMinas(event.target, minas.array)
    marcarCasillasPresionadas(array)


    if (event.button == 0 && !event.target.classList.contains('boton_flag')) {
        event.target.click()
        actualizarEtiquetaCasilla(event.target);
        if (juego.estado !== "Ganaste" && juego.estado !== "Perdiste") {
            actualizarHud("Jugando");
        }
    }
    if (event.target.dataset.nMinas && minas.banderas) {
        if (event.target.dataset.nMinas == minas.banderas)
            expansion(sinMinas(event.target, minas.array), minas.contador, minas.banderas)
    }
}

function eventoMouseOut(event, casillas, numeros) {
    if (!event.target.classList.contains('casilla')) {
        return;
    }

    if (mouseDown) {
        if (event.target.classList.contains('boton_pressed')) {
            event.target.classList.remove('boton_pressed')
        }
        let pressed = Array.from(document.getElementsByClassName('boton_pressed'))
        pressed.forEach(elemento => {
            elemento.classList.remove('boton_pressed')
        })
    }
}

function eventoMouseOver(event, casillas, numeros) {
    if (!event.target.classList.contains('casilla')) {
        return;
    }

    if (mouseDown) {
        if (!(event.target.classList.contains('boton_pressed'))) {
            event.target.classList.add('boton_pressed')
        }
        if (!event.target.classList.contains('boton_closed')) {
            let minas = chequearMinas(event.target, casillas, numeros)
            let array = sinMinas(event.target, minas.array)
            marcarCasillasPresionadas(array, "add")
        }
    }
}

function marcarCasillasPresionadas(array, string) {
    if (string) {
        array.forEach(elemento => {
            elemento.classList.add('boton_pressed')
        })
    } else {
        array.forEach(elemento => {
            elemento.classList.remove('boton_pressed')
        })
    }
}

let mouseDown = false;

function eventoDeClicks(event) {

    const casillas = document.getElementsByClassName('casilla');
    const numeros = tomarNumeros()

    if (event.type == 'mousedown') {
        eventoMouseDown(event, casillas, numeros)
    }

    if (event.type == 'mouseout') {
        eventoMouseOut(event)
    }

    if (event.type == 'mouseover') {
        eventoMouseOver(event, casillas, numeros)
    }

    if (event.type == 'mouseup') {
        eventoMouseUp(event, casillas, numeros)
    }

    if (event.type == "contextmenu") {
        event.preventDefault();
    }
}

function quitarEventos(objetivo) {
    if (objetivo.classList.contains('boton_0')) {
        objetivo.removeEventListener('click', generarChequeo)
        objetivo.removeEventListener('mouseout', eventoDeClicks)
        objetivo.removeEventListener('mouseover', eventoDeClicks)
        objetivo.removeEventListener('contextmenu', eventoDeClicks)
        objetivo.removeEventListener('keydown', eventoTecladoCasilla)
    }
}

function bloquearEventosCasilla(objetivo) {
    objetivo.removeEventListener('click', generarChequeo);
    objetivo.removeEventListener('mouseout', eventoDeClicks);
    objetivo.removeEventListener('mouseover', eventoDeClicks);
    objetivo.removeEventListener('contextmenu', eventoDeClicks);
    objetivo.removeEventListener('keydown', eventoTecladoCasilla);
    objetivo.removeAttribute('tabindex');
}

function parche(evento) {
    evento.classList.remove('boton_closed')
    actualizarEtiquetaCasilla(evento);
}

function chequearAlRededor(evento, casillaCondicion) {

    if (!casillaCondicion) {
        functionCasillaCondicion(evento, casillaCondicion)
    } else {
        functionCasillaCondicion(null, casillaCondicion)
    }
}

function functionCasillaCondicion(evento, casillaCondicion) {
    let target = event[evento] || casillaCondicion
    let estadoDelJuego = false;
    if (!target.classList.contains('boton_flag')) {
        iniciarTiempo();

        parche(target)

        let posicion = tomarNumeros();
        if (target.dataset.mina == "true") { // Si tiene mina coloca  mine red y explosion
            explosion(target)
            estadoDelJuego = true;
        } else {                                    // Si no tiene mina chequea la posicion para poder contar las minas al rededor correctamente.
            const casillas = Array.from(document.getElementsByClassName('casilla'))
            chequearMinas(target, casillas, posicion, true)
            finDePartida(posicion.minas, estadoDelJuego);
        }
        quitarEventos(target)
    }


}

function chequearMinas(target, casillas, posicion, boolean) {
    posicion = posicion || tomarNumeros()
    let minas;
    if (target.dataset.posicion == "esquina") {
        let columnas = parseInt(posicion.columnas);
        let filas = parseInt(posicion.filas)
        let esquinas = [1, columnas, columnas * filas, (columnas * filas) - (columnas - 1)]

        if (target.dataset.numero == esquinas[0]) {
            minas = chequearEsquina(target, casillas, "noroeste");
            if (boolean) {
                expansion(sinMinas(target, minas.array), minas.contador)
                colocarNumero(target, minas.contador)
            }
        }

        if (target.dataset.numero == esquinas[1]) {
            minas = chequearEsquina(target, casillas, "noreste");
            if (boolean) {
                expansion(sinMinas(target, minas.array), minas.contador)
                colocarNumero(target, minas.contador)
            }

        }

        if (target.dataset.numero == esquinas[3]) {
            minas = chequearEsquina(target, casillas, "suroeste");
            if (boolean) {
                expansion(sinMinas(target, minas.array), minas.contador)
                colocarNumero(target, minas.contador)
            }

        }

        if (target.dataset.numero == esquinas[2]) {
            minas = chequearEsquina(target, casillas, "sureste");
            if (boolean) {
                expansion(sinMinas(target, minas.array), minas.contador)
                colocarNumero(target, minas.contador)
            }

        }

    }

    if (target.dataset.posicion == "norte") {
        minas = chequearNorte(target, casillas);
        if (boolean) {
            expansion(sinMinas(target, minas.array), minas.contador)
            colocarNumero(target, minas.contador)
        }

    }

    if (target.dataset.posicion == "sur") {
        minas = chequearSur(target, casillas);
        if (boolean) {
            expansion(sinMinas(target, minas.array), minas.contador)
            colocarNumero(target, minas.contador)
        }

    }

    if (target.dataset.posicion == "centrales") {
        minas = chequearCentrales(target, casillas);
        if (boolean) {
            expansion(sinMinas(target, minas.array), minas.contador)
            colocarNumero(target, minas.contador)
        }

    }

    if (target.dataset.posicion == "oeste") {
        minas = chequearOeste(target, casillas);
        if (boolean) {
            expansion(sinMinas(target, minas.array), minas.contador)
            colocarNumero(target, minas.contador)
        }

    }

    if (target.dataset.posicion == "este") {
        minas = chequearEste(target, casillas);
        if (boolean) {
            expansion(sinMinas(target, minas.array), minas.contador)
            colocarNumero(target, minas.contador)
        }

    }
    return minas;
}

function chequearEsquina(evento, casillas, esquina) {
    let retorno = {};
    let numeros = tomarNumeros()
    let columnas = parseInt(numeros.columnas)

    let arrayNoroeste = [+1, +columnas, +(columnas + 1)]
    let arrayNoreste = [-1, +columnas, +(columnas - 1)]
    let arraySuroeste = [+1, -columnas, -(columnas - 1)]
    let arraySureste = [-1, -columnas, -(columnas + 1)]
    let array;

    let casillaActual = evento.dataset.numero - 1;
    let contador = 0;
    let contadorBanderas = 0;

    switch (esquina) {
        case "noroeste":

            retorno.array = arrayNoroeste
            for (let i = 0; i < arrayNoroeste.length; i++) {
                let casillaAdyacente = casillaActual + arrayNoroeste[i];
                if (casillas[casillaAdyacente].dataset.mina == "true") {
                    contador++;
                }
                if (casillas[casillaAdyacente].classList.contains('boton_flag')) {
                    contadorBanderas++;
                }
            }

            break;

        case "noreste":

            retorno.array = arrayNoreste
            for (let i = 0; i < arrayNoroeste.length; i++) {
                let casillaAdyacente = casillaActual + arrayNoreste[i];
                if (casillas[casillaAdyacente].dataset.mina == "true") {
                    contador++;
                }
                if (casillas[casillaAdyacente].classList.contains('boton_flag')) {
                    contadorBanderas++;
                }
            }

            break;

        case "suroeste":

            retorno.array = arraySuroeste
            for (let i = 0; i < arrayNoroeste.length; i++) {
                let casillaAdyacente = casillaActual + arraySuroeste[i];
                if (casillas[casillaAdyacente].dataset.mina == "true") {
                    contador++;
                }
                if (casillas[casillaAdyacente].classList.contains('boton_flag')) {
                    contadorBanderas++;
                }
            }

            break;

        case "sureste":

            retorno.array = arraySureste
            for (let i = 0; i < arrayNoroeste.length; i++) {
                let casillaAdyacente = casillaActual + arraySureste[i];
                if (casillas[casillaAdyacente].dataset.mina == "true") {
                    contador++;
                }
                if (casillas[casillaAdyacente].classList.contains('boton_flag')) {
                    contadorBanderas++;
                }
            }

            break;
    }

    retorno.banderas = contadorBanderas;
    retorno.contador = contador;

    return retorno;
}

function chequearCentrales(evento, casillas) {
    let retorno = {};
    let numeros = tomarNumeros()
    let columnas = parseInt(numeros.columnas)

    let casillaActual = evento.dataset.numero - 1;
    let contador = 0;
    let contadorBanderas = 0;
    let array = [+columnas, +1, -1, +(columnas - 1), +(columnas + 1), -columnas, -(columnas - 1), -(columnas + 1)]

    for (let i = 0; i < array.length; i++) {
        let casillaAdyacente = casillaActual + array[i];
        if (casillas[casillaAdyacente].dataset.mina == "true") {
            contador++;
        }
        if (casillas[casillaAdyacente].classList.contains('boton_flag')) {
            contadorBanderas++;
        }
    }
    retorno.banderas = contadorBanderas;
    retorno.contador = contador;
    retorno.array = array;
    return retorno;
}

function chequearNorte(evento, casillas) {
    let retorno = {};
    let numeros = tomarNumeros()
    let columnas = parseInt(numeros.columnas)
    let casillaActual = evento.dataset.numero - 1;
    let contador = 0;
    let contadorBanderas = 0;
    let array = [+columnas, +1, -1, +(columnas - 1), +(columnas + 1)]

    for (let i = 0; i < array.length; i++) {
        let casillaAdyacente = casillaActual + array[i];
        if (casillas[casillaAdyacente].dataset.mina == "true") {
            contador++;
        }
        if (casillas[casillaAdyacente].classList.contains('boton_flag')) {
            contadorBanderas++;
        }
    }

    retorno.banderas = contadorBanderas
    retorno.contador = contador
    retorno.array = array;
    return retorno;
}

function chequearSur(evento, casillas) {
    let retorno = {}
    let numeros = tomarNumeros()
    let columnas = parseInt(numeros.columnas)
    let casillaActual = evento.dataset.numero - 1;
    let contador = 0;
    let contadorBanderas = 0;
    let array = [+1, -1, -columnas, -(columnas + 1), -(columnas - 1)]

    for (let i = 0; i < array.length; i++) {
        let casillaAdyacente = casillaActual + array[i];
        if (casillas[casillaAdyacente].dataset.mina == "true") {
            contador++;
        }
        if (casillas[casillaAdyacente].classList.contains('boton_flag')) {
            contadorBanderas++;
        }
    }

    retorno.banderas = contadorBanderas;
    retorno.contador = contador
    retorno.array = array;
    return retorno;
}

function chequearOeste(evento, casillas) {
    let retorno = {};
    let numeros = tomarNumeros()
    let columnas = parseInt(numeros.columnas)
    let casillaActual = evento.dataset.numero - 1;
    let contador = 0;
    let contadorBanderas = 0;
    let array = [-columnas, +columnas, +1, -(columnas - 1), +(columnas + 1)]

    for (let i = 0; i < array.length; i++) {
        let casillaAdyacente = casillaActual + array[i];
        if (casillas[casillaAdyacente].dataset.mina == "true") {
            contador++;
        }
        if (casillas[casillaAdyacente].classList.contains('boton_flag')) {
            contadorBanderas++;
        }
    }

    retorno.banderas = contadorBanderas;
    retorno.contador = contador;
    retorno.array = array;
    return retorno;
}

function chequearEste(evento, casillas) {
    let retorno = {}
    let numeros = tomarNumeros()
    let columnas = parseInt(numeros.columnas)
    let casillaActual = evento.dataset.numero - 1;
    let contador = 0;
    let contadorBanderas = 0;
    let array = [-columnas, +columnas, -1, +(columnas - 1), -(columnas + 1)]

    for (let i = 0; i < array.length; i++) {
        let casillaAdyacente = casillaActual + array[i];
        if (casillas[casillaAdyacente].dataset.mina == "true") {
            contador++;
        }
        if (casillas[casillaAdyacente].classList.contains('boton_flag')) {
            contadorBanderas++;
        }
    }

    retorno.banderas = contadorBanderas;
    retorno.contador = contador
    retorno.array = array;
    return retorno;
}

function colocarNumero(evento, minas) {
    evento.classList.add(`boton_${minas}`)
    evento.dataset.nMinas = minas
    actualizarEtiquetaCasilla(evento);
}

function sinMinas(evento, array) {
    let casillaActual = parseInt(evento.dataset.numero) - 1
    const casillas = Array.from(document.getElementsByClassName('casilla'));
    let casillasSinMinas = []

    for (let i = 0; i < array.length; i++) {
        let casillaAdyacente = casillaActual + array[i];

        if (casillas[casillaAdyacente].classList.contains('boton_closed')) {
            casillasSinMinas.push(casillas[casillaAdyacente])
        }
    }
    return casillasSinMinas;
}

function expansion(array, minas, banderas) {

    for (let i = 0; i < array.length; i++) {
        if (minas == 0) {
            chequearAlRededor("target", array[i])
        }
        if (minas && banderas) {
            if (minas == banderas) {
                chequearAlRededor("target", array[i])
            }
        }
    }

}

function explosion(evento) {
    detenerTiempo();
    document.removeEventListener('mousedown', eventoDeClicks)
    document.removeEventListener('mouseup', eventoDeClicks)
    const casillas = Array.from(document.getElementsByClassName('casilla'))


    casillas.forEach(elemento => {
        if (elemento.classList.contains('boton_flag') && elemento.dataset.mina == "false") {
            elemento.classList.add('boton_wrong')
        }
        elemento.dataset.mina == "true" ? elemento.classList.add('boton_mine') : elemento.dataset.mina
        bloquearEventosCasilla(elemento)
        actualizarEtiquetaCasilla(elemento)
    })
    evento.classList.remove('boton_mine')
    evento.classList.add('boton_9')
    actualizarEtiquetaCasilla(evento)
    actualizarHud("Perdiste");
}


function finDePartida(minas, boolean) {

    if (!boolean) {
        const casillas = Array.from(document.getElementsByClassName('boton_closed'))
        if (casillas.length == parseInt(minas)) {
            victoria();
        }
    }
}

function victoria() {
    detenerTiempo();
    const casillas = Array.from(document.getElementsByClassName('casilla'));
    document.removeEventListener('mouseup', eventoDeClicks);
    document.removeEventListener('mousedown', eventoDeClicks);

    casillas.forEach(elemento => {
        bloquearEventosCasilla(elemento);
        if (elemento.classList.contains('boton_closed')) {
            elemento.classList.remove('boton_closed');
            elemento.classList.add('boton_flag');
        }
        actualizarEtiquetaCasilla(elemento);
    })
    actualizarHud("Ganaste");
}


function crearFuncionChequeoAlRededor(target) {
    return function () {
        chequearAlRededor(target);
    }
}

const generarChequeo = crearFuncionChequeoAlRededor("target");
