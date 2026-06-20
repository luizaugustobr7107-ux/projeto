// Array com os pares de itens que ficarão escondidos nas cartas
const itensOriginais = ['🚗', '🏍️', '🚀', '✈️', '🎨', '🎮', '🍕', '⚽'];
let itensDuplicados = [...itensOriginais, ...itensOriginais];

// Variáveis de estado do jogo
let primeiraCarta = null;
let segundaCarta = null;
let bloquearTabuleiro = false;
let acertos = 0;
let tentativas = 0;

// Variáveis do Temporizador
let tempoSegundos = 0;
let intervaloTempo = null;
let cronometroIniciado = false;

// Seleção de elementos do DOM
const gradeElement = document.getElementById('grade');
const acertosElement = document.getElementById('acertos');
const tentativasElement = document.getElementById('tentativas');
const tempoElement = document.getElementById('tempo');
const mensagemVitoria = document.getElementById('mensagem-vitoria');

// Função para embaralhar o array (Algoritmo Fisher-Yates)
function embaralhar(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Função para criar o tabuleiro dinamicamente
function criarTabuleiro() {
    gradeElement.innerHTML = ''; // Limpa a grade antiga
    const itensEmbaralhados = embaralhar(itensDuplicados);

    itensEmbaralhados.forEach((item, index) => {
        const carta = document.createElement('div');
        carta.classList.add('carta');
        carta.dataset.valor = item; // Armazena o valor do emoji no atributo 'data-valor'
        carta.dataset.id = index;
        
        // Adiciona o evento de clique para virar a carta
        carta.addEventListener('click', virarCarta);
        
        gradeElement.appendChild(carta);
    });
}

// Função executada quando o usuário clica em uma carta
function virarCarta() {
    if (bloquearTabuleiro) return; // Impede cliques durante a animação de erro
    if (this === primeiraCarta) return; // Impede clicar duas vezes na mesma carta aberto

    // Inicia o cronômetro no primeiro clique válido da partida
    if (!cronometroIniciado) {
        iniciarCronometro();
        cronometroIniciado = true;
    }

    this.classList.add('virada');
    this.innerText = this.dataset.valor; // Mostra o emoji

    if (!primeiraCarta) {
        // Primeiro clique do par
        primeiraCarta = this;
    } else {
        // Segundo clique do par
        segundaCarta = this;
        verificarPar();
    }
}

// Função que checa se as duas cartas selecionadas são iguais
function verificarPar() {
    tentativas++;
    tentativasElement.innerText = tentativas;

    const eIgual = primeiraCarta.dataset.valor === segundaCarta.dataset.valor;

    if (eIgual) {
        desabilitarCartas();
    } else {
        desvirarCartas();
    }
}

// Caso as cartas sejam iguais, aplica estilo definitivo e remove evento de clique
function desabilitarCartas() {
    primeiraCarta.classList.add('combinada');
    segundaCarta.classList.add('combinada');
    
    primeiraCarta.removeEventListener('click', virarCarta);
    segundaCarta.removeEventListener('click', virarCarta);

    acertos++;
    acertosElement.innerText = acertos;

    resetarTurno();

    // Verifica condição de vitória 8 pares encontrados
    if (acertos === itensOriginais.length) {
        clearInterval(intervaloTempo); // Para o cronômetro
        mensagemVitoria.classList.remove('oculto');
    }
}

// Caso sejam diferentes, espera 1 segundo para o usuário memorizar e as esconde novamente
function desvirarCartas() {
    bloquearTabuleiro = true;

    setTimeout(() => {
        primeiraCarta.classList.remove('virada');
        segundaCarta.classList.remove('virada');
        primeiraCarta.innerText = '';
        segundaCarta.innerText = '';

        resetarTurno();
    }, 1000);
}

// Reseta as variáveis de cada jogada
function resetarTurno() {
    [primeiraCarta, segundaCarta] = [null, null];
    bloquearTabuleiro = false;
}

// Funções de gerenciamento do tempo
function iniciarCronometro() {
    tempoSegundos = 0;
    intervaloTempo = setInterval(() => {
        tempoSegundos++;
        const minutos = String(Math.floor(tempoSegundos / 60)).padStart(2, '0');
        const segundos = String(tempoSegundos % 60).padStart(2, '0');
        tempoElement.innerText = `${minutos}:${segundos}`;
    }, 1000);
}

// Função para reiniciar ou começar uma nova partida
function reiniciarJogo() {
    clearInterval(intervaloTempo);
    cronometroIniciado = false;
    tempoSegundos = 0;
    acertos = 0;
    tentativas = 0;
    
    // Reseta displays visuais
    tempoElement.innerText = "00:00";
    acertosElement.innerText = "0";
    tentativasElement.innerText = "0";
    mensagemVitoria.classList.add('oculto');
    
    resetarTurno();
    criarTabuleiro();
}

// Inicializa o jogo assim que a página é carregada
criarTabuleiro();