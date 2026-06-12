document.addEventListener("DOMContentLoaded", () => {
    // Gestor do Sistema de 4 Músicas
    const tracks = {
        m1: document.getElementById("audio-m1"), // Início / Estrelas
        m2: document.getElementById("audio-m2"), // Castelo
        m3: document.getElementById("audio-m3"), // Cano / Prisão
        m4: document.getElementById("audio-m4")  // Clímax Final
    };
    let currentTrack = null;

    function playMusic(trackKey) {
        if (currentTrack) {
            tracks[currentTrack].pause();
            tracks[currentTrack].currentTime = 0;
        }
        currentTrack = trackKey;
        tracks[trackKey].play().catch(() => console.log("Aguardando interação do utilizador para áudio."));
    }

    // Máquina de transição básica
    function switchScreen(hideId, showId) {
        document.getElementById(hideId).classList.add("hidden");
        document.getElementById(showId).classList.remove("hidden");
    }

    function triggerFlashEffect(duration, callback) {
        const flash = document.getElementById("cinema-flash");
        flash.classList.remove("hidden");
        flash.style.opacity = "1";
        setTimeout(() => {
            if (callback) callback();
            flash.style.opacity = "0";
            setTimeout(() => flash.classList.add("hidden"), duration / 2);
        }, duration / 2);
    }

    // --- INTRODUÇÃO DIGITADA ---
    const textIntro = "O Reino do Amor está em perigo.\nO terrível Capitão Saudade roubou as memórias mais preciosas de Rafael e Bárbara.\nSem essas memórias, toda a história construída juntos poderá desaparecer para sempre.\nApenas uma pessoa pode recuperá-las.\nEssa pessoa é você, Bárbara.";
    
    function runTypewriter(text, targetEl, speed, callback) {
        let idx = 0;
        targetEl.innerHTML = "";
        function appendChar() {
            if (idx < text.length) {
                let char = text.charAt(idx);
                if (char === '\n') {
                    targetEl.innerHTML += '<br><br>';
                    idx++;
                    setTimeout(appendChar, speed * 8);
                } else {
                    targetEl.innerHTML += char;
                    idx++;
                    setTimeout(appendChar, speed);
                }
                if (targetEl.parentElement.scrollHeight > targetEl.parentElement.clientHeight) {
                    targetEl.parentElement.scrollTop = targetEl.parentElement.scrollHeight;
                }
            } else if (callback) {
                callback();
            }
        }
        appendChar();
    }

    runTypewriter(textIntro, document.getElementById("intro-text"), 35, () => {
        document.getElementById("btn-start").classList.remove("hidden");
    });

    document.getElementById("btn-start").addEventListener("click", () => {
        playMusic('m1');
        switchScreen("screen-intro", "screen-game");
        spawnNextStar();
    });

    // --- BASE DE DADOS DO QUIZ ATUALIZADA ---
    const quizData = [
        { q: "Em qual cidade saímos juntos pela primeira vez para jantar?", type: "input", correct: ["JUATUBA"], msg: "Perfeito! O ponto de partida da nossa história. ⭐" },
        { q: "Onde pedalamos juntos pela primeira vez?", type: "input", correct: ["PAMPULHA"], msg: "Isso mesmo! Aquela pedalada inesquecível. ⭐" },
        { q: "Quem disse 'Eu te amo' primeiro?", type: "choice", opts: ["Rafael", "Bárbara"], correct: "Rafael", msg: "Exatamente! Ele não aguentou guardar esse sentimento. ⭐" },
        { q: "O que mais irrita a Bárbara no Rafael? (Seja sincera 😂)", type: "choice", opts: ["Rafael dormir muito tarde", "Rafael me apertar toda hora", "Rafael ser esquecido"], correct: "ANY", msg: "Você conhece perfeitamente os defeitos do Rafael! 😂 ⭐" },
        { q: "Onde foi o pedido de namoro?", type: "input", correct: ["CRISTO REDENTOR"], msg: "Lugar maravilhoso e abençoado! ⭐" },
        { q: "O que mais me faz sentir realizado hoje?", type: "choice", opts: ["Ter trocado de carro 🚗", "Ter conquistado nosso apartamento 🏠", "Estar vivendo tudo isso ao seu lado ❤️"], correct: "Estar vivendo tudo isso ao seu lado ❤️", msg: "Com certeza! Estar ao seu lado é a maior realização. ⭐" },
        { q: "Para onde foi nossa primeira viagem juntos?", type: "input", correct: ["TIRADENTES"], msg: "Inesquecível! A primeira de todas as rotas. ⭐" }
    ];

    let starScore = 0;
    let playerGamePos = 12; 
    const playerMario = document.getElementById("player-mario");
    const worldStar = document.getElementById("target-star");
    const walkBtn = document.getElementById("btn-walk");
    const horizonCastle = document.getElementById("horizon-castle");

    function spawnNextStar() {
        if (starScore >= quizData.length) {
            walkBtn.innerText = "ENTRAR NO CASTELO ▶";
            walkBtn.disabled = false;
            return;
        }
        worldStar.style.left = (35 + starScore * 7) + "vw";
        worldStar.classList.remove("hidden");
        walkBtn.disabled = false;
    }

    walkBtn.addEventListener("click", () => {
        if (starScore >= quizData.length) {
            playerMario.classList.add("char-walking");
            horizonCastle.style.transform = "scale(2.5) translateX(-30px)";
            playerGamePos += 10;
            playerMario.style.left = playerGamePos + "vw";
            walkBtn.disabled = true;

            setTimeout(() => {
                playerMario.classList.remove("char-walking");
                triggerFlashEffect(1800, () => {
                    playMusic('m2'); 
                    switchScreen("screen-game", "screen-castle");
                    buildCastleGallery();
                });
            }, 2000);
            return;
        }

        playerMario.classList.add("char-walking");
        playerGamePos += 8;
        playerMario.style.left = playerGamePos + "vw";

        let currentScale = 0.3 + (playerGamePos * 0.008);
        horizonCastle.style.transform = `scale(${currentScale})`;

        let targetStarLeft = parseFloat(worldStar.style.left);
        if (playerGamePos >= targetStarLeft - 6) {
            playerMario.classList.remove("char-walking");
            walkBtn.disabled = true;
            worldStar.classList.add("hidden");
            openQuizModal();
        }
    });

    function openQuizModal() {
        const overlay = document.getElementById("quiz-overlay");
        const qText = document.getElementById("quiz-question");
        const container = document.getElementById("quiz-answers-container");
        const feedback = document.getElementById("quiz-feedback");
        
        feedback.innerText = "";
        container.innerHTML = "";
        overlay.classList.remove("hidden");

        let currentQuiz = quizData[starScore];
        qText.innerText = currentQuiz.q;

        if (currentQuiz.type === "input") {
            let input = document.createElement("input");
            input.type = "text"; input.id = "quiz-text-input"; input.placeholder = "Digite aqui...";
            let confirmBtn = document.createElement("button");
            confirmBtn.className = "btn-retro"; confirmBtn.innerText = "CONFIRMAR";
            confirmBtn.style.padding = "8px 15px"; confirmBtn.style.marginTop = "10px";
            
            confirmBtn.onclick = () => {
                let val = input.value.toUpperCase().trim();
                let matched = currentQuiz.correct.some(ans => val.includes(ans));
                if (matched) processCorrectAnswer(feedback, overlay);
                else feedback.innerText = "Tente se lembrar com carinho... 🤔";
            };
            container.appendChild(input);
            container.appendChild(confirmBtn);
        } else {
            currentQuiz.opts.forEach(opt => {
                let optBtn = document.createElement("button");
                optBtn.className = "quiz-opt"; optBtn.innerText = opt;
                optBtn.onclick = () => {
                    if (currentQuiz.correct === "ANY" || opt === currentQuiz.correct) {
                        processCorrectAnswer(feedback, overlay);
                    } else {
                        feedback.innerText = "Humm, essa não é a resposta certa... 🌟";
                    }
                };
                container.appendChild(optBtn);
            });
        }
    }

    function processCorrectAnswer(feedback, overlay) {
        feedback.innerText = quizData[starScore].msg;
        starScore++;
        document.getElementById("star-count").innerText = starScore;
        setTimeout(() => {
            overlay.classList.add("hidden");
            spawnNextStar();
        }, 2000);
    }

    // --- GALERIA DO CASTELO ---
    const labelsQuadros = [
        "01 - Primeira vez saindo juntos ❤️",
        "02 - Primeira viagem juntos ✈️",
        "03 - Primeira foto postada juntos 📸",
        "04 - Pedido de namoro 💍",
        "05 - Primeira pedalada juntos 🚴",
        "06 - Parceria em todos os momentos 🤝",
        "07 - Primeira foto magrinhos na pista 🏃",
        "08 - Um teste para ver como ficaríamos casando 👰🤵",
        "09 - Momento de curtição 😎",
        "10 - Felicidade define 😁",
        "11 - Pequenos momentos, grandes lembranças ❤️",
        "12 - Cada dia ao seu lado vale a pena ✨",
        "13 - Construindo nossa história juntos 🏠",
        "14 - Colecionando sonhos e conquistas 🌟"
    ];

    function buildCastleGallery() {
        const scroller = document.getElementById("castle-gallery");
        scroller.innerHTML = "";

        for (let i = 1; i <= 14; i++) {
            let numStr = i < 10 ? `0${i}` : i;
            let item = document.createElement("div");
            item.className = "frame-portal";
            item.style.backgroundImage = `url('fotos/${numStr}.jpg')`;
            
            item.onclick = () => {
                document.getElementById("modal-img").src = `fotos/${numStr}.jpg`;
                document.getElementById("modal-caption").innerText = labelsQuadros[i - 1];
                document.getElementById("photo-overlay").classList.remove("hidden");
            };
            scroller.appendChild(item);
        }

        let blockEnd = document.createElement("div");
        blockEnd.className = "end-gallery-block";
        
        let redBtn = document.createElement("button");
        redBtn.className = "mario-red-btn";
        redBtn.innerText = "PROSSEGUIR ➔";
        redBtn.onclick = () => {
            switchScreen("screen-castle", "screen-golden-door");
        };

        blockEnd.appendChild(redBtn);
        scroller.appendChild(blockEnd);
    }

    document.getElementById("btn-close-modal").onclick = () => {
        document.getElementById("photo-overlay").classList.add("hidden");
    };

    document.getElementById("btn-proceed-to-pipe").onclick = () => {
        playMusic('m3'); 
        switchScreen("screen-golden-door", "screen-pipe");
    };

    // --- FASE DO CANO ---
    let pipeWalked = 15;
    const pBtn = document.getElementById("btn-walk-pipe");
    const pChar = document.getElementById("player-pipe");

    pBtn.onclick = () => {
        pChar.classList.add("char-walking");
        pipeWalked += 20;
        pChar.style.left = pipeWalked + "vw";

        if (pipeWalked >= 62) {
            pBtn.disabled = true;
            pChar.style.transform = "translateY(60px)";
            pChar.style.opacity = "0";
            pChar.style.transition = "all 0.5s ease-in";
            
            setTimeout(() => {
                triggerFlashEffect(1500, () => {
                    switchScreen("screen-pipe", "screen-boss");
                    setupBossZone();
                });
            }, 600);
        }
    };

    // --- FASE FINAL: PRISÃO DO VILÃO ---
    let bossWalked = 15;
    function setupBossZone() {
        const boBtn = document.getElementById("btn-walk-boss");
        const boChar = document.getElementById("player-boss");
        const bubble = document.getElementById("boss-dialog");

        setTimeout(() => {
            bubble.innerText = "Você recuperou as memórias... Mas o Rafael ficará trancado aqui para sempre!";
            bubble.classList.remove("hidden");
        }, 600);

        boBtn.onclick = () => {
            boChar.classList.add("char-walking");
            bossWalked += 12;
            boChar.style.left = bossWalked + "vw";

            if (bossWalked >= 52) {
                boBtn.disabled = true;
                boChar.classList.remove("char-walking");
                bubble.classList.add("hidden");
                
                document.getElementById("boss-villain").style.transform = "scale(0)";
                document.getElementById("boss-villain").style.transition = "all 0.8s ease";
                document.getElementById("rafael-cage").style.border = "none";
                document.querySelector(".cage-bars").style.display = "none";

                generateExplosionParticles();

                setTimeout(() => {
                    triggerFlashEffect(2500, () => {
                        playMusic('m4'); 
                        switchScreen("screen-boss", "screen-reveal");
                        runCinematicReveal();
                    });
                }, 2000);
            }
        };
    }

    function generateExplosionParticles() {
        for (let i = 0; i < 20; i++) {
            createVisualParticle("✨", Math.random() * 100, Math.random() * 100);
        }
    }

    // --- REVELAÇÃO DA FOTO FINAL 15 ---
    function runCinematicReveal() {
        const photo = document.getElementById("photo-climax");
        const caption = document.getElementById("caption-climax");

        setTimeout(() => {
            photo.style.opacity = "1";
            setTimeout(() => {
                caption.classList.remove("hidden");
                setTimeout(() => {
                    triggerFlashEffect(2000, () => {
                        switchScreen("screen-reveal", "screen-letter");
                        runNarrativeFlow();
                    });
                }, 6000);
            }, 2500);
        }, 500);
    }

    // --- CARTA E NARRATIVA ---
    const narrativeScript = "Naquele dia...\nEu não estava pensando apenas em tudo o que vivemos.\nEu estava pensando em todas as próximas fases que quero viver ao seu lado.\n\nE foi naquele momento que tive a certeza de que queria você comigo para sempre.";
    
    function runNarrativeFlow() {
        const preBox = document.getElementById("pre-letter-box");
        runTypewriter(narrativeScript, preBox, 45, () => {
            setTimeout(() => {
                preBox.classList.add("hidden");
                fetchFinalLetter();
            }, 3500);
        });
    }

    async function fetchFinalLetter() {
        const paper = document.getElementById("typed-letter-content");
        paper.classList.remove("hidden");
        let txtData = "";

        try {
            let res = await fetch("mensagem.txt");
            if (!res.ok) throw new Error();
            txtData = await res.text();
        } catch {
            txtData = "Bárbara, meu amor,\n\nNossa melhor fase não foi a que passou. Nossa melhor fase é a que estamos vivendo agora e tudo o que ainda vamos construir juntos.\n\nEu te amo para sempre!";
        }

        runTypewriter(txtData, paper, 35, () => {
            document.getElementById("chronometer-container").classList.remove("hidden");
            document.getElementById("btn-trigger-outro").classList.remove("hidden");
            initLiveTicker();
            runContinuousHearts();
        });
    }

    function initLiveTicker() {
        const startPoint = new Date("2023-10-13T00:00:00");
        const display = document.getElementById("live-ticker");

        setInterval(() => {
            let current = new Date();
            let elapsed = current - startPoint;

            let yrs = current.getFullYear() - startPoint.getFullYear();
            let mths = current.getMonth() - startPoint.getMonth();
            let days = current.getDate() - startPoint.getDate();

            if (days < 0) {
                mths--;
                let lastDayPrev = new Date(current.getFullYear(), current.getMonth(), 0).getDate();
                days += lastDayPrev;
            }
            if (mths < 0) {
                yrs--; mths += 12;
            }

            let hrs = Math.floor((elapsed / (1000 * 60 * 60)) % 24);
            let mins = Math.floor((elapsed / (1000 * 60)) % 60);
            let secs = Math.floor((elapsed / 1000) % 60);

            display.innerHTML = `${yrs} Anos<br>${mths} Meses<br>${days} Dias<br>${hrs} Horas<br>${mins} Minutos<br>${secs} Segundos`;
        }, 1000);
    }

    function runContinuousHearts() {
        setInterval(() => {
            createVisualParticle(Math.random() > 0.4 ? "❤️" : "✨", Math.random() * 100, 105);
        }, 600);
    }

    function createVisualParticle(symbol, x, y) {
        const container = document.getElementById("particle-canvas");
        const p = document.createElement("div");
        p.className = "canvas-particle";
        p.innerText = symbol;
        p.style.left = x + "vw";
        p.style.top = y === 105 ? "105vh" : y + "vh";
        p.style.fontSize = (Math.random() * 14 + 12) + "px";
        p.style.animationDuration = (Math.random() * 3 + 3) + "s";
        container.appendChild(p);
        setTimeout(() => p.remove(), 6000);
    }

    document.getElementById("btn-trigger-outro").onclick = () => {
        switchScreen("screen-letter", "screen-outro");
        const fill = document.getElementById("progress-loading-fill");
        
        setTimeout(() => {
            fill.style.width = "100%";
            fill.style.transition = "width 3.5s linear";
            
            setTimeout(() => {
                document.getElementById("term-status").classList.remove("hidden");
                setTimeout(() => {
                    document.querySelector(".terminal-box").classList.add("hidden");
                    document.getElementById("stats-board").classList.remove("hidden");
                    
                    setTimeout(() => {
                        document.getElementById("stats-board").classList.add("hidden");
                        document.getElementById("final-credits").classList.remove("hidden");
                    }, 5000);
                }, 1500);
            }, 3600);
        }, 500);
    };
});