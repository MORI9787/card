let score = 0;
let highScore = localStorage.getItem('highScore') || 0;
let val1, val2;
let timerId = null;
let remainingTime = 10;

// 初期化
document.getElementById('high-score-display').innerText = `最高スコア: ${highScore}`;

function startGame() {
    score = 0;
    document.getElementById('title-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'block';
    nextQuestion();
}

function nextQuestion() {
    if (timerId) clearInterval(timerId);
    
    val1 = Math.floor(Math.random() * 500) + 1;
    val2 = Math.floor(Math.random() * 500) + 1;
    while (val1 === val2) val2 = Math.floor(Math.random() * 500) + 1;

    const bases = [2, 8, 10, 16];
    const [base1, base2] = bases.sort(() => 0.5 - Math.random()).slice(0, 2);

    updateCard(0, val1, base1);
    updateCard(1, val2, base2);

    startTimer(10);
}

function updateCard(id, val, base) {
    let displayVal = val.toString(base).toUpperCase();
    const card = document.getElementById(`card${id}`);
    card.querySelector('.num').innerText = displayVal;
    card.querySelector('.base').innerText = `BASE ${base}`;
    
    // 文字数によるフォント調整
    const numEl = card.querySelector('.num');
    if (displayVal.length > 8) numEl.style.fontSize = '30px';
    else if (displayVal.length > 6) numEl.style.fontSize = '40px';
    else numEl.style.fontSize = '60px';
}

function startTimer(time) {
    remainingTime = time;
    document.getElementById('timer-display').innerText = `TIME: ${remainingTime}`;
    timerId = setInterval(() => {
        remainingTime--;
        document.getElementById('timer-display').innerText = `TIME: ${remainingTime}`;
        if (remainingTime <= 0) gameOver("TIME UP!");
    }, 1000);
}

let isProcessing = false; // 連打防止用

function checkAnswer(choice) {
    if (isProcessing) return; // アニメーション中は操作禁止
    isProcessing = true;

    clearInterval(timerId); // タイマー停止
    const correctIndex = (val1 > val2) ? 0 : 1;
    const isCorrect = (choice === correctIndex);

    // カードを裏返す処理
    const cardElements = [document.getElementById('card0'), document.getElementById('card1')];
    
    // 両方のカードを裏返す
    cardElements.forEach((card, index) => {
        card.classList.add('is-flipped');
        const back = card.querySelector('.card-back');
        const text = back.querySelector('.result-text');
        
        // 正解判定を反映
        if (index === correctIndex) {
            back.classList.add('correct');
            text.innerText = "正解!";
        } else {
            back.classList.add('wrong');
            text.innerText = "外れ";
        }
    });

    // 1秒後に次の問題へ（またはゲームオーバー）
    setTimeout(() => {
        if (isCorrect) {
            score += Math.max(val1, val2);
            document.getElementById('score-display').innerText = `SCORE: ${score}`;
            resetCards(cardElements);
            nextQuestion();
            isProcessing = false;
        } else {
            gameOver("ゲーム終了");
        }
    }, 1000);
}

// カードの見た目を元に戻す関数
function resetCards(cards) {
    cards.forEach(card => {
        card.classList.remove('is-flipped');
        card.querySelector('.card-back').className = 'card-back'; // クラスリセット
    });
}

function gameOver(msg) {
    clearInterval(timerId);
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('highScore', highScore);
    }
    alert(`${msg}\nスコア: ${score}`);
    location.reload(); // タイトルに戻るためリロード
}
