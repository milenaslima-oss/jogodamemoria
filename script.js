// Símbolos usados para formar os 8 pares do jogo.
const simbolos = ["🐶", "🐱", "🐸", "🦊", "🐼", "🐵", "🦁", "🐧"];

const tabuleiro = document.getElementById("tabuleiro");
const elementoTempo = document.getElementById("tempo");
const elementoTentativas = document.getElementById("tentativas");
const elementoPares = document.getElementById("pares");
const elementoMensagem = document.getElementById("mensagem");
const botaoIniciar = document.getElementById("botao-iniciar");

let primeiraCarta = null;
let segundaCarta = null;
let bloqueado = true;
let tentativas = 0;
let paresEncontrados = 0;
let tempoRestante = 120;
let intervalo = null;
let partidaAtiva = false;

// Cria uma lista com dois exemplares de cada símbolo e embaralha.
function criarCartasEmbaralhadas() {
    const cartas = [...simbolos, ...simbolos];

    for (let i = cartas.length - 1; i > 0; i--) {
        const indiceAleatorio = Math.floor(Math.random() * (i + 1));
        [cartas[i], cartas[indiceAleatorio]] =
            [cartas[indiceAleatorio], cartas[i]];
    }

    return cartas;
}

// Monta visualmente as 16 cartas no tabuleiro.
function montarTabuleiro() {
    tabuleiro.innerHTML = "";
    const cartasEmbaralhadas = criarCartasEmbaralhadas();

    cartasEmbaralhadas.forEach((simbolo, indice) => {
        const carta = document.createElement("button");
        carta.type = "button";
        carta.classList.add("carta");
        carta.textContent = "?";
        carta.dataset.simbolo = simbolo;
        carta.dataset.indice = indice;
        carta.setAttribute("aria-label", `Carta ${indice + 1}, fechada`);
        carta.disabled = true;
        carta.addEventListener("click", selecionarCarta);

        tabuleiro.appendChild(carta);
    });
}

// Inicia ou reinicia todos os elementos da partida.
function iniciarPartida() {
    clearInterval(intervalo);

    primeiraCarta = null;
    segundaCarta = null;
    bloqueado = false;
    tentativas = 0;
    paresEncontrados = 0;
    tempoRestante = 120;
    partidaAtiva = true;

    elementoTempo.textContent = tempoRestante;
    elementoTentativas.textContent = tentativas;
    elementoPares.textContent = `${paresEncontrados} / 8`;
    elementoMensagem.textContent = "Boa sorte! Encontre os pares.";
    botaoIniciar.textContent = "Reiniciar partida";

    montarTabuleiro();

    document.querySelectorAll(".carta").forEach(carta => {
        carta.disabled = false;
    });

    iniciarCronometro();
}

// Faz a contagem regressiva de 120 segundos.
function iniciarCronometro() {
    intervalo = setInterval(() => {
        tempoRestante--;
        elementoTempo.textContent = tempoRestante;

        if (tempoRestante <= 0) {
            encerrarPartida(false);
        }
    }, 1000);
}

// Mostra o símbolo da carta selecionada e compara as duas cartas.
function selecionarCarta(evento) {
    const cartaSelecionada = evento.currentTarget;

    if (
        !partidaAtiva ||
        bloqueado ||
        cartaSelecionada.classList.contains("revelada") ||
        cartaSelecionada.classList.contains("encontrada")
    ) {
        return;
    }

    cartaSelecionada.textContent = cartaSelecionada.dataset.simbolo;
    cartaSelecionada.classList.add("revelada");
    cartaSelecionada.setAttribute(
        "aria-label",
        `Carta ${Number(cartaSelecionada.dataset.indice) + 1}: ${cartaSelecionada.dataset.simbolo}`
    );

    if (primeiraCarta === null) {
        primeiraCarta = cartaSelecionada;
        return;
    }

    segundaCarta = cartaSelecionada;
    tentativas++;
    elementoTentativas.textContent = tentativas;
    compararCartas();
}

// Mantém o par aberto ou fecha as duas cartas diferentes.
function compararCartas() {
    bloqueado = true;

    const encontrouPar =
        primeiraCarta.dataset.simbolo === segundaCarta.dataset.simbolo;

    if (encontrouPar) {
        primeiraCarta.classList.remove("revelada");
        segundaCarta.classList.remove("revelada");
        primeiraCarta.classList.add("encontrada");
        segundaCarta.classList.add("encontrada");

        primeiraCarta.disabled = true;
        segundaCarta.disabled = true;

        paresEncontrados++;
        elementoPares.textContent = `${paresEncontrados} / 8`;
        limparSelecao();

        if (paresEncontrados === 8) {
            encerrarPartida(true);
        } else {
            bloqueado = false;
        }
    } else {
        setTimeout(() => {
            fecharCarta(primeiraCarta);
            fecharCarta(segundaCarta);
            limparSelecao();
            bloqueado = false;
        }, 900);
    }
}

// Esconde novamente uma carta que não faz parte de um par.
function fecharCarta(carta) {
    carta.textContent = "?";
    carta.classList.remove("revelada");
    carta.setAttribute(
        "aria-label",
        `Carta ${Number(carta.dataset.indice) + 1}, fechada`
    );
}

// Limpa as referências das duas cartas selecionadas.
function limparSelecao() {
    primeiraCarta = null;
    segundaCarta = null;
}

// Encerra a partida e mostra a mensagem correspondente.
function encerrarPartida(venceu) {
    partidaAtiva = false;
    bloqueado = true;
    clearInterval(intervalo);

    document.querySelectorAll(".carta").forEach(carta => {
        carta.disabled = true;
    });

    if (venceu) {
        elementoMensagem.textContent =
            "Parabéns! Você encontrou todos os pares e venceu!";
    } else {
        elementoMensagem.textContent =
            `O tempo acabou! Você encontrou ${paresEncontrados} de 8 pares.`;
    }

    botaoIniciar.textContent = "Jogar novamente";
}

botaoIniciar.addEventListener("click", iniciarPartida);

// Exibe o tabuleiro fechado antes de a primeira partida começar.
montarTabuleiro();
