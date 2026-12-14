/**
 * 蜘蛛纸牌游戏 - 单花色版本
 *
 * 核心数据结构：
 * - cards: 所有牌的数组，每张牌包含 suit, rank, faceUp, id
 * - columns: 10列牌组，每列是牌的数组
 * - stock: 发牌区的牌（背面朝上）
 * - foundation: 回收区，收集完成的K-A序列
 *
 * 核心逻辑：
 * 1. 初始化：生成8套104张牌，洗牌，发初始54张到10列
 * 2. 拖拽：只能拖动正面朝上的连续递减序列
 * 3. 放置：目标牌必须点数大1（5→6），空列可放任意牌
 * 4. 序列检测：形成K-A同花色序列后移到回收区
 * 5. 通关：8组K-A完成后显示胜利
 */
class SpiderSolitaire {
    constructor() {
        this.columns = [];
        this.stock = [];
        this.foundation = [];
        this.dragState = null;
        this.selectedCard = null;
        this.completedCount = 0;
        this.dealCount = 0;
        this.timerInterval = null;
        this.startTime = null;
        this.init();
    }

    /**
     * 初始化游戏
     */
    init() {
        this.createDeck();
        this.shuffleDeck();
        this.dealInitialCards();
        this.render();
        this.bindEvents();
        this.startTimer();
        this.checkOrientation();
    }

    /**
     * 创建牌组：8套104张黑桃花色
     */
    createDeck() {
        this.cards = [];
        const suits = ['♠'];
        const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

        for (let set = 0; set < 8; set++) {
            for (let rank = 0; rank < 13; rank++) {
                this.cards.push({
                    id: `${set}-${rank}`,
                    suit: suits[0],
                    rank: rank + 1,
                    rankDisplay: ranks[rank],
                    faceUp: false,
                    setId: set
                });
            }
        }
    }

    /**
     * 洗牌：随机打乱牌序
     */
    shuffleDeck() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    /**
     * 初始发牌：前4列各6张，后6列各5张，共54张
     */
    dealInitialCards() {
        this.columns = Array(10).fill(null).map(() => []);

        for (let col = 0; col < 4; col++) {
            for (let i = 0; i < 6; i++) {
                const card = this.cards.pop();
                if (i === 5) card.faceUp = true;
                this.columns[col].push(card);
            }
        }

        for (let col = 4; col < 10; col++) {
            for (let i = 0; i < 5; i++) {
                const card = this.cards.pop();
                if (i === 4) card.faceUp = true;
                this.columns[col].push(card);
            }
        }

        this.stock = [...this.cards];
        this.cards = [];
    }

    /**
     * 渲染游戏界面
     */
    render() {
        this.renderColumns();
        this.renderFoundation();
        this.renderStockPile();
    }

    /**
     * 渲染10列牌
     */
    renderColumns() {
        const board = document.getElementById('gameBoard');
        if (!board) return;
        board.innerHTML = '';
        // Ten cards, nine gaps and the board's horizontal padding.
        const scale = Math.min(1, window.innerWidth / 1132, (window.innerHeight - 50) / 640);
        document.documentElement.style.setProperty('--scale', scale);
        const stackSpace = board.clientHeight - 155 * scale;

        this.columns.forEach((column, colIndex) => {
            const colEl = document.createElement('div');
            colEl.className = 'column';
            colEl.dataset.colIndex = colIndex;

            const faceUpGap = Math.max(18, 30 * scale);
            const faceDownGap = 18 * scale;
            const gap = card => card.faceUp ? faceUpGap : faceDownGap;
            const stack = column.slice(0, -1).reduce((sum, card) => sum + gap(card), 0);
            const fit = stack > stackSpace ? stackSpace / stack : 1;
            let currentTop = 0;
            column.forEach((card, cardIndex) => {
                const cardEl = this.createCardElement(card);
                const offset = gap(card) * fit;

                cardEl.style.top = `${currentTop}px`;
                cardEl.style.zIndex = cardIndex;
                currentTop += offset;
                colEl.appendChild(cardEl);
            });

            if (column.length === 0) {
                const placeholder = document.createElement('div');
                placeholder.style.cssText = `width:var(--card-width);height:var(--card-height);border:2px dashed rgba(255,255,255,0.3);border-radius:8px;position:absolute;top:0;left:0;`;
                colEl.appendChild(placeholder);
            }

            board.appendChild(colEl);
        });
    }

    /**
     * 创建纸牌DOM元素
     */
    createCardElement(card) {
        const cardEl = document.createElement('div');
        cardEl.className = `card ${card.faceUp ? 'face-up' : 'face-down'}`;
        cardEl.dataset.cardId = card.id;

        if (card.faceUp) {
            cardEl.innerHTML = `
                <div class="card-face">
                    <div class="card-corner top">
                        <span class="card-rank">${card.rankDisplay}</span>
                        <span class="card-suit-small">${card.suit}</span>
                    </div>
                    <div class="card-center">${card.suit}</div>
                    <div class="card-corner bottom">
                        <span class="card-rank">${card.rankDisplay}</span>
                        <span class="card-suit-small">${card.suit}</span>
                    </div>
                </div>
                <div class="card-back"></div>
            `;
        } else {
            cardEl.innerHTML = `<div class="card-back"></div>`;
        }

        return cardEl;
    }

    /**
     * 渲染回收区
     */
    renderFoundation() {
        const slot = document.querySelector('.foundation-slot');
        if (!slot) return;

        slot.innerHTML = '';
        const completedCount = this.foundation.length;

        const computedStyle = getComputedStyle(document.documentElement);
        const scale = parseFloat(computedStyle.getPropertyValue('--scale')) || 1;
        const cardWidth = 80 * scale;
        const cardSpacing = 35 * scale;
        const slotWidth = cardWidth + Math.max(0, completedCount - 1) * cardSpacing;
        slot.style.width = `${slotWidth}px`;

        for (let i = 0; i < completedCount; i++) {
            const card = this.foundation[i][0];
            const cardEl = this.createCardElement(card);
            cardEl.style.position = 'absolute';
            cardEl.style.top = `${10 * scale}px`;
            cardEl.style.left = `${i * cardSpacing}px`;
            slot.appendChild(cardEl);
        }
    }

    /**
     * 渲染发牌区
     */
    renderStockPile() {
        const stockPile = document.getElementById('stockPile');
        if (!stockPile) return;

        if (this.stock.length === 0) {
            stockPile.innerHTML = `
                <div class="card" style="opacity: 0.3;">
                    <div class="card-back"></div>
                </div>
                <span class="stock-count" id="stockCount">0</span>
            `;
            stockPile.classList.add('disabled');
        } else {
            stockPile.innerHTML = `
                <div class="card">
                    <div class="card-back"></div>
                </div>
                <span class="stock-count" id="stockCount">${this.stock.length}</span>
            `;
            this.updateStockPileState();
        }
    }

    /**
     * 更新发牌区状态
     */
    updateStockPileState() {
        const stockPile = document.getElementById('stockPile');
        if (!stockPile) return;

        const canDeal = this.columns.every(col =>
            col.length > 0 && col.some(card => card.faceUp)
        );

        if (canDeal && this.stock.length > 0) {
            stockPile.classList.remove('disabled');
        } else {
            stockPile.classList.add('disabled');
        }
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        document.getElementById('stockPile').addEventListener('click', () => {
            if (!document.getElementById('stockPile').classList.contains('disabled')) {
                this.dealCards();
            }
        });

        document.getElementById('gameBoard').addEventListener('mousedown', (e) => {
            this.handleMouseDown(e);
        });

        document.addEventListener('mousemove', (e) => {
            this.handleMouseMove(e);
        });

        document.addEventListener('mouseup', () => {
            this.handleMouseUp();
        });

        document.getElementById('gameBoard').addEventListener('touchstart', (e) => {
            this.handleTouchStart(e);
        }, { passive: false });

        document.addEventListener('touchmove', (e) => {
            this.handleTouchMove(e);
        }, { passive: false });

        document.addEventListener('touchend', (e) => {
            this.handleTouchEnd(e);
        });

        document.querySelectorAll('[data-restart]').forEach(button => {
            button.addEventListener('click', () => this.restart());
        });

        document.getElementById('rotateBtn').addEventListener('click', () => {
            this.requestLandscape();
        });

        document.getElementById('keepPortraitBtn').addEventListener('click', () => {
            this.keepPortrait();
        });
    }

    /**
     * 检测是否需要显示横屏提示
     */
    checkOrientation() {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

        if (!isMobile) return;

        if (window.innerHeight > window.innerWidth) {
            document.getElementById('orientationModal').classList.add('show');
        }
    }

    /**
     * 请求横屏
     */
    async requestLandscape() {
        try {
            if (document.documentElement.requestFullscreen) {
                await document.documentElement.requestFullscreen();
            }

            if (screen.orientation && screen.orientation.lock) {
                await screen.orientation.lock('landscape');
            }

            document.getElementById('orientationModal').classList.remove('show');
        } catch {
            this.showRotateHint();
        }
    }

    /**
     * 显示旋转提示
     */
    showRotateHint() {
        document.getElementById('orientationModal').classList.remove('show');
        this.showMessage('请手动旋转手机至横屏');
    }

    /**
     * 保持竖屏选择
     */
    keepPortrait() {
        document.getElementById('orientationModal').classList.remove('show');
    }

    /**
     * 开始计时器
     */
    startTimer() {
        this.stopTimer();
        this.startTime = Date.now();
        this.updateTimer();
        this.timerInterval = setInterval(() => this.updateTimer(), 1000);
    }

    /**
     * 停止计时器
     */
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    /**
     * 更新计时器显示
     */
    updateTimer() {
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        const timerEl = document.getElementById('timer');
        if (timerEl) {
            timerEl.textContent = `用时：${minutes}分${seconds}秒`;
        }
    }

    /**
     * 获取格式化用时
     */
    getElapsedTime() {
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        return `${minutes}分${seconds}秒`;
    }

    /**
     * 发牌：每轮发10张
     */
    dealCards() {
        const canDeal = this.columns.every(col =>
            col.length > 0 && col.some(card => card.faceUp)
        );

        if (!canDeal) {
            this.showMessage('每列需要有正面朝上的牌才能发牌');
            return;
        }

        if (this.dealCount >= 5 || this.stock.length === 0) {
            this.showMessage('没有更多牌了');
            return;
        }

        for (let col = 0; col < 10; col++) {
            if (this.stock.length > 0) {
                const card = this.stock.pop();
                card.faceUp = true;
                this.columns[col].push(card);
            }
        }

        this.dealCount++;
        this.render();
        this.checkSequences();
        this.updateStockPileState();
        this.checkDeadlock();
    }

    /**
     * 处理鼠标按下
     */
    handleMouseDown(e) {
        const cardEl = e.target.closest('.card');
        if (!cardEl) return;

        const column = cardEl.closest('.column');
        const colIndex = parseInt(column.dataset.colIndex);
        const cardId = cardEl.dataset.cardId;
        const columnCards = this.columns[colIndex];

        let cardIndex = columnCards.findIndex(c => c.id === cardId);
        if (cardIndex === -1) return;

        const card = columnCards[cardIndex];

        if (!card.faceUp) {
            return;
        }

        if (this.isValidDrag(columnCards, cardIndex)) {
            this.startDrag(e, colIndex, cardIndex);
        }
    }

    /**
     * 检查是否可以拖动
     */
    isValidDrag(columnCards, cardIndex) {
        if (!columnCards[cardIndex].faceUp) return false;

        for (let i = cardIndex; i < columnCards.length - 1; i++) {
            const current = columnCards[i];
            const next = columnCards[i + 1];

            if (current.suit !== next.suit || current.rank !== next.rank + 1) {
                return false;
            }
        }

        return true;
    }

    /**
     * 开始拖拽
     */
    startDrag(e, colIndex, cardIndex) {
        const column = this.columns[colIndex];
        const cards = column.slice(cardIndex);
        const columnEl = document.querySelector(`.column[data-col-index="${colIndex}"]`);
        const cardEls = columnEl ? columnEl.querySelectorAll('.card') : [];

        this.dragState = {
            colIndex,
            cardIndex,
            cards,
            cardEls: Array.from(cardEls).slice(cardIndex),
            startX: e.clientX,
            startY: e.clientY,
            initialPositions: [],
            offsetX: 0,
            offsetY: 0
        };

        this.dragState.cardEls.forEach(el => {
            this.dragState.initialPositions.push({
                left: el.offsetLeft,
                top: el.offsetTop
            });
        });

        this.selectedCard = { colIndex, cardIndex };
        this.highlightSelected(cards);

        this.dragState.cardEls.forEach(el => el.classList.add('dragging'));
    }

    /**
     * 处理鼠标移动
     */
    handleMouseMove(e) {
        if (!this.dragState) return;

        const dx = e.clientX - this.dragState.startX;
        const dy = e.clientY - this.dragState.startY;

        this.dragState.offsetX = dx;
        this.dragState.offsetY = dy;

        this.dragState.cardEls.forEach((el, index) => {
            const pos = this.dragState.initialPositions[index];
            el.style.left = `${pos.left + dx}px`;
            el.style.top = `${pos.top + dy}px`;
        });

        this.highlightDropTarget(e.clientX, e.clientY);
    }

    /**
     * 高亮拖动的牌
     */
    highlightSelected(cards) {
        document.querySelectorAll('.card.selected').forEach(el => {
            el.classList.remove('selected');
        });

        cards.forEach(card => {
            const el = document.querySelector(`[data-card-id="${card.id}"]`);
            if (el) el.classList.add('selected');
        });
    }

    /**
     * 高亮可放置的目标
     */
    highlightDropTarget(mouseX, mouseY) {
        document.querySelectorAll('.card.drop-target').forEach(el => {
            el.classList.remove('drop-target');
        });

        const targetCard = this.getCardAtPosition(mouseX, mouseY);
        if (targetCard) {
            const el = document.querySelector(`[data-card-id="${targetCard.id}"]`);
            if (el) el.classList.add('drop-target');
        }
    }

    /**
     * 获取指定位置的牌
     */
    getCardAtPosition(x, y) {
        const elements = document.elementsFromPoint(x, y);
        for (const el of elements) {
            if (el.classList.contains('card') && el.classList.contains('face-up')) {
                const cardId = el.dataset.cardId;
                for (const column of this.columns) {
                    const card = column.find(c => c.id === cardId);
                    if (card) return card;
                }
            }
        }
        return null;
    }

    /**
     * 处理鼠标松开
     */
    handleMouseUp() {
        if (!this.dragState) return;

        this.dragState.cardEls.forEach(el => {
            el.classList.remove('dragging');
            el.classList.remove('drop-target');
        });

        const placed = this.tryPlaceCard();

        if (!placed) {
            this.dragState.cardEls.forEach((el, index) => {
                const pos = this.dragState.initialPositions[index];
                el.style.left = `${pos.left}px`;
                el.style.top = `${pos.top}px`;
            });
        }

        this.dragState = null;
        this.selectedCard = null;
        this.clearHighlights();
    }

    /**
     * 处理触摸开始
     */
    handleTouchStart(e) {
        e.preventDefault();
        if (e.touches.length !== 1) return;

        const touch = e.touches[0];
        const x = touch.clientX;
        const y = touch.clientY;

        // 尝试找到触摸点下的卡片
        let cardEl = null;
        const elements = document.elementsFromPoint(x, y);
        for (const el of elements) {
            if (el.classList.contains('card')) {
                cardEl = el;
                break;
            }
        }

        if (!cardEl) return;

        const column = cardEl.closest('.column');
        if (!column) return;

        const colIndex = parseInt(column.dataset.colIndex);
        const cardId = cardEl.dataset.cardId;
        const columnCards = this.columns[colIndex];

        let cardIndex = columnCards.findIndex(c => c.id === cardId);
        if (cardIndex === -1) return;

        const card = columnCards[cardIndex];
        if (!card.faceUp) return;

        if (this.isValidDrag(columnCards, cardIndex)) {
            this.startDrag({ clientX: x, clientY: y, target: cardEl }, colIndex, cardIndex);
        }
    }

    /**
     * 处理触摸移动
     */
    handleTouchMove(e) {
        if (!this.dragState) return;
        e.preventDefault();
        if (e.touches.length !== 1) return;

        const touch = e.touches[0];
        const x = touch.clientX;
        const y = touch.clientY;

        const dx = x - this.dragState.startX;
        const dy = y - this.dragState.startY;

        this.dragState.offsetX = dx;
        this.dragState.offsetY = dy;

        this.dragState.cardEls.forEach((el, index) => {
            const pos = this.dragState.initialPositions[index];
            el.style.left = `${pos.left + dx}px`;
            el.style.top = `${pos.top + dy}px`;
        });

        this.highlightDropTarget(x, y);
    }

    /**
     * 处理触摸结束
     */
    handleTouchEnd(e) {
        if (!this.dragState) return;
        if (e.changedTouches.length !== 1) return;

        this.dragState.cardEls.forEach(el => {
            el.classList.remove('dragging');
            el.classList.remove('drop-target');
        });

        const placed = this.tryPlaceCard();

        if (!placed) {
            this.dragState.cardEls.forEach((el, index) => {
                const pos = this.dragState.initialPositions[index];
                el.style.left = `${pos.left}px`;
                el.style.top = `${pos.top}px`;
            });
        }

        this.dragState = null;
        this.selectedCard = null;
        this.clearHighlights();
    }

    /**
     * 卡片晃动动画
     */
    shakeCard(cardEl) {
        if (!cardEl) return;
        cardEl.classList.add('invalid-move');
        setTimeout(() => {
            cardEl.classList.remove('invalid-move');
        }, 300);
    }

    /**
     * 尝试放置牌组
     */
    tryPlaceCard() {
        const { colIndex, cardIndex, cards, startX, offsetX } = this.dragState;
        const mouseX = startX + offsetX;

        let targetColIndex = -1;
        const columns = document.querySelectorAll('.column');

        for (let i = 0; i < columns.length; i++) {
            const rect = columns[i].getBoundingClientRect();
            if (mouseX >= rect.left && mouseX <= rect.right) {
                targetColIndex = i;
                break;
            }
        }

        if (targetColIndex === -1) return false;
        if (targetColIndex === colIndex) return false;

        const targetColumn = this.columns[targetColIndex];
        const firstCard = cards[0];

        if (targetColumn.length === 0) {
            this.moveCards(colIndex, cardIndex, targetColIndex);
            return true;
        }

        const topCard = targetColumn[targetColumn.length - 1];
        if (topCard.faceUp && topCard.suit === firstCard.suit && topCard.rank === firstCard.rank + 1) {
            this.moveCards(colIndex, cardIndex, targetColIndex);
            return true;
        }

        return false;
    }

    /**
     * 检测牌是否连续递减
     */
    isValidSequence(column, startIndex) {
        if (startIndex < 12) return false;

        const suit = column[startIndex].suit;

        for (let j = 0; j < 13; j++) {
            const pos = startIndex - j;
            const card = column[pos];
            const expectedRank = 1 + j;

            if (!card) return false;
            if (card.suit !== suit || card.rank !== expectedRank || !card.faceUp) {
                return false;
            }
        }
        return true;
    }

    /**
     * 检查是否形成K-A序列并回收
     */
    checkSequences() {
        let foundSequence = false;

        for (let colIndex = 0; colIndex < this.columns.length; colIndex++) {
            const column = this.columns[colIndex];
            if (column.length < 13) continue;

            for (let i = column.length - 13; i < column.length; i++) {
                if (column[i].rank !== 1) continue;

                if (this.isValidSequence(column, i)) {
                    const sequence = [];
                    for (let k = 0; k < 13; k++) {
                        sequence.push(column.pop());
                    }
                    sequence.reverse();

                    this.foundation.push(sequence);
                    this.completedCount++;
                    foundSequence = true;

                    if (i >= 13) {
                        const cardAbove = column[i - 13];
                        if (cardAbove && !cardAbove.faceUp) {
                            cardAbove.faceUp = true;
                        }
                    }
                    break;
                }
            }
        }

        if (foundSequence) {
            this.renderColumns();
            this.renderFoundation();
            this.renderStockPile();

            if (this.completedCount >= 8) {
                this.stopTimer();
                const email = document.getElementById('win-email');
                email.textContent = 'withdong02@qq.com';
                email.href = 'mailto:' + email.textContent;
                document.getElementById('winModal').classList.add('show');
            }
            this.checkSequences();
        }
    }

    /**
     * 清除高亮
     */
    clearHighlights() {
        document.querySelectorAll('.card.selected, .card.drop-target').forEach(el => {
            el.classList.remove('selected', 'drop-target');
        });
    }

    /**
     * 显示提示信息
     */
    showMessage(text) {
        const msg = document.getElementById('message');
        msg.textContent = text;
        msg.classList.add('show');
        setTimeout(() => msg.classList.remove('show'), 2000);
    }

    /**
     * 移动牌组
     */
    moveCards(fromColIndex, fromCardIndex, toColIndex) {
        const cards = this.columns[fromColIndex].splice(fromCardIndex);
        this.columns[toColIndex].push(...cards);

        const fromColumn = this.columns[fromColIndex];
        if (fromColumn.length > 0) {
            const topCard = fromColumn[fromColumn.length - 1];
            if (!topCard.faceUp) {
                topCard.faceUp = true;
            }
        }

        this.render();
        this.checkSequences();
        this.updateStockPileState();
        this.checkDeadlock();
    }

    /**
     * 检测牌是否连续递减
     */
    findPossibleMoves() {
        const moves = [];

        for (let fromCol = 0; fromCol < 10; fromCol++) {
            const column = this.columns[fromCol];
            if (column.length === 0) continue;

            for (let cardIndex = 0; cardIndex < column.length; cardIndex++) {
                const card = column[cardIndex];
                if (!card.faceUp) continue;

                if (!this.isValidDrag(column, cardIndex)) continue;

                const dragCards = column.slice(cardIndex);

                for (let toCol = 0; toCol < 10; toCol++) {
                    if (toCol === fromCol) continue;

                    const targetColumn = this.columns[toCol];

                    if (targetColumn.length === 0) {
                        moves.push({ fromCol, cardIndex, toCol });
                    } else {
                        const topCard = targetColumn[targetColumn.length - 1];
                        if (topCard.faceUp && topCard.suit === dragCards[0].suit && topCard.rank === dragCards[0].rank + 1) {
                            moves.push({ fromCol, cardIndex, toCol });
                        }
                    }
                }
            }
        }

        return moves;
    }

    /**
     * 检查死锁
     */
    checkDeadlock() {
        if (this.completedCount >= 8) return;

        if (this.stock.length > 0) return;

        const canDeal = this.columns.every(col =>
            col.length === 0 || col.some(card => card.faceUp)
        );

        if (!canDeal) return;

        const moves = this.findPossibleMoves();
        if (moves.length === 0) {
            setTimeout(() => {
                document.getElementById('deadlockModal').classList.add('show');
            }, 500);
        }
    }

    /**
     * 重新开始游戏
     */
    restart() {
        document.getElementById('winModal').classList.remove('show');
        document.getElementById('deadlockModal').classList.remove('show');
        this.stopTimer();
        this.columns = [];
        this.stock = [];
        this.foundation = [];
        this.dragState = null;
        this.selectedCard = null;
        this.completedCount = 0;
        this.dealCount = 0;

        this.createDeck();
        this.shuffleDeck();
        this.dealInitialCards();
        this.render();
        this.startTimer();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const game = new SpiderSolitaire();
    window.addEventListener('resize', () => {
        game.dragState = null;
        game.render();
    });

    const introModal = document.getElementById('introModal');
    introModal.classList.add('show');
    document.getElementById('introStartBtn').addEventListener('click', () => {
        introModal.classList.remove('show');
    });
    introModal.addEventListener('click', (e) => {
        if (e.target === introModal) {
            introModal.classList.remove('show');
        }
    });
});
