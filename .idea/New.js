class Car {
    constructor(x, y, width, height, canvasId, speed) {
        this._x = x;
        this._y = y;
        this._width = width;
        this._height = height;
        this._canvas = document.getElementById(canvasId);
        this._ctx = this._canvas.getContext("2d");
        this._baseSpeed = speed || 2;
        this._speed = this._baseSpeed;
        this._flag = 'top';
    }

    draw() {
        this._ctx.beginPath();
        this._ctx.rect(this._x, this._y, this._width, this._height);
        this._ctx.strokeStyle = "black";
        this._ctx.stroke();
        this._ctx.fillStyle = "red";
        this._ctx.fill();
        this._ctx.closePath();
    }

    // Xóa toàn bộ canvas để vẽ frame mới
    clear() {
        this._ctx.clearRect(0, 0, this._canvas.width, this._canvas.height);
    }

    move() {
        switch (this._flag) {
            case 'top':
                this._y -= this._speed;
                if (this._y + this._height < 0) this._y = this._canvas.height;
                break;
            case 'down':
                this._y += this._speed;
                if (this._y > this._canvas.height) this._y = -this._height;
                break;
            case 'left':
                this._x -= this._speed;
                if (this._x + this._width < 0) this._x = this._canvas.width;
                break;
            case 'right':
                this._x += this._speed;
                if (this._x > this._canvas.width) this._x = -this._width;
                break;
        }
    }

    boost(isBoost) {
        this._speed = isBoost ? this._baseSpeed * 3 : this._baseSpeed;
    }
}

class Obstacle {
    constructor(canvasId, speed) {
        this._canvas = document.getElementById(canvasId);
        this._ctx = this._canvas.getContext("2d");
        this._width = 40;
        this._height = 40;
        this._color = "yellow";
        this._x = Math.random() * (this._canvas.width - this._width);
        this._y = -this._height;
        this._speed = speed;
    }

    draw() {
        this._ctx.fillStyle = this._color;
        this._ctx.fillRect(this._x, this._y, this._width, this._height);
    }

    update() {
        this._y += this._speed;
    }
}

// --- KHỞI TẠO BIẾN TOÀN CỤC ---
const canvasId = "canvas";
const canvas = document.getElementById(canvasId);
const ctx = canvas.getContext("2d");
const car = new Car(225, 400, 50, 50, canvasId, 2);

let obstacles = [];
let score = 0;
let frameCount = 0;
let isGameOver = false;

// --- HÀM LOGIC ---
function checkCollision(rect1, rect2) {
    return rect1._x < rect2._x + rect2._width &&
        rect1._x + rect1._width > rect2._x &&
        rect1._y < rect2._y + rect2._height &&
        rect1._y + rect1._height > rect2._y;
}

function gameLoop() {
    if (isGameOver) return;

    car.clear();

    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.setLineDash([20, 20]);
    ctx.lineDashOffset = -frameCount * 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();

    car.move();
    car.draw();

    frameCount++;
    if (frameCount % Math.max(20, 60 - Math.floor(score / 5)) === 0) {
        obstacles.push(new Obstacle(canvasId, 3 + (score / 10)));
    }

    for (let i = 0; i < obstacles.length; i++) {
        obstacles[i].update();
        obstacles[i].draw();

        if (checkCollision(car, obstacles[i])) {
            isGameOver = true;
            alert("GAME OVER! Điểm của bạn: " + score);
            location.reload();
            return;
        }

        if (obstacles[i]._y > canvas.height) {
            obstacles.splice(i, 1);
            i--;
            score++;
            console.log("Score: " + score);
        }
    }

    ctx.setLineDash([]);
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Score: " + score, 10, 30);

    requestAnimationFrame(gameLoop);
}

window.addEventListener("keydown", function(e) {
    if (e.keyCode === 17) car.boost(true); // Ctrl
    switch (e.keyCode) {
        case 38: car._flag = 'top'; break;
        case 40: car._flag = 'down'; break;
        case 37: car._flag = 'left'; break;
        case 39: car._flag = 'right'; break;
    }
});

window.addEventListener("keyup", function(e) {
    if (e.keyCode === 17) car.boost(false);
});

gameLoop();