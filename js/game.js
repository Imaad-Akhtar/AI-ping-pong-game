const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

/* Detect game mode */

const params = new URLSearchParams(window.location.search);
const gameMode = params.get("mode") || "single";

/* Paddle settings */

let paddleWidth = 10;
let paddleHeight = 80;
let paddleSpeed = 6;

/* Sounds */

let hitSound = new Audio("assets/sounds/hit.wav");
let scoreSound = new Audio("assets/sounds/score.wav");

/* Game state */

let paused = false;
let countdown = 0;

/* Player positions */

let player1Y = canvas.height / 2 - paddleHeight / 2;
let player2Y = canvas.height / 2 - paddleHeight / 2;

/* Ball */

let ballX = canvas.width / 2;
let ballY = canvas.height / 2;
let ballSize = 10;

let baseBallSpeedX = 4;
let baseBallSpeedY = 3;

let ballSpeedX = baseBallSpeedX;
let ballSpeedY = baseBallSpeedY;

/* Ball trail */

let ballTrail = [];

/* Scores */

let score1 = 0;
let score2 = 0;

/* Controls */

let upPressed = false;
let downPressed = false;
let wPressed = false;
let sPressed = false;

document.addEventListener("keydown", keyDownHandler);
document.addEventListener("keyup", keyUpHandler);

/* Pause */

document.addEventListener("keydown", function(e){
if(e.key === "p"){
paused = !paused;
}
});

/* Key press */

function keyDownHandler(e){

if(e.key === "ArrowUp"){
e.preventDefault();
upPressed = true;
}

if(e.key === "ArrowDown"){
e.preventDefault();
downPressed = true;
}

if(e.key === "w") wPressed = true;
if(e.key === "s") sPressed = true;

}

function keyUpHandler(e){

if(e.key === "ArrowUp"){
e.preventDefault();
upPressed = false;
}

if(e.key === "ArrowDown"){
e.preventDefault();
downPressed = false;
}

if(e.key === "w") wPressed = false;
if(e.key === "s") sPressed = false;

}

/* Paddle movement */

function movePaddles(){

if(wPressed && player1Y > 0)
player1Y -= paddleSpeed;

if(sPressed && player1Y < canvas.height - paddleHeight)
player1Y += paddleSpeed;

/* Player 2 controls in two-player mode */

if(gameMode === "two"){

if(upPressed && player2Y > 0)
player2Y -= paddleSpeed;

if(downPressed && player2Y < canvas.height - paddleHeight)
player2Y += paddleSpeed;

}

}

/* AI opponent */

function aiMove(){

let settings = JSON.parse(localStorage.getItem("pingpongSettings")) || {difficulty:"medium"};

let speed = 0.6;

if(settings.difficulty === "easy") speed = 0.4;
if(settings.difficulty === "medium") speed = 0.7;
if(settings.difficulty === "hard") speed = 1;

let predictedY = ballY + ballSpeedY * 10;

if(predictedY > player2Y + paddleHeight/2){
player2Y += paddleSpeed * speed;
}

if(predictedY < player2Y + paddleHeight/2){
player2Y -= paddleSpeed * speed;
}

}

/* Ball movement */

function moveBall(){

ballTrail.push({x: ballX, y: ballY});

if(ballTrail.length > 10){
ballTrail.shift();
}

ballX += ballSpeedX;
ballY += ballSpeedY;

/* Top & bottom bounce */

if(ballY <= 0 || ballY >= canvas.height){
ballSpeedY *= -1;
}

/* Left paddle */

if(ballX <= 20){

if(
ballY + ballSize > player1Y &&
ballY - ballSize < player1Y + paddleHeight
){

let collidePoint = ballY - (player1Y + paddleHeight/2);
collidePoint = collidePoint / (paddleHeight/2);

let angle = collidePoint * Math.PI/4;
let direction = 1;

ballSpeedX = direction * baseBallSpeedX * Math.cos(angle);
ballSpeedY = baseBallSpeedY * Math.sin(angle);

hitSound.play();

}

}

/* Right paddle */

if(ballX >= canvas.width - 20){

if(
ballY + ballSize > player2Y &&
ballY - ballSize < player2Y + paddleHeight
){

let collidePoint = ballY - (player2Y + paddleHeight/2);
collidePoint = collidePoint / (paddleHeight/2);

let angle = collidePoint * Math.PI/4;
let direction = -1;

ballSpeedX = direction * baseBallSpeedX * Math.cos(angle);
ballSpeedY = baseBallSpeedY * Math.sin(angle);

hitSound.play();

}

}

/* Player 2 scores */

if(ballX < 0){

score2++;
scoreSound.play();
resetBall();

}

/* Player 1 scores */

if(ballX > canvas.width){

score1++;
scoreSound.play();
resetBall();

}

}

/* Reset ball */

function resetBall(){

paused = true;

ballX = canvas.width / 2;
ballY = canvas.height / 2;

ballSpeedX = baseBallSpeedX * (Math.random() > 0.5 ? 1 : -1);
ballSpeedY = baseBallSpeedY * (Math.random() > 0.5 ? 1 : -1);

updateScore();
checkWinner();

/* Countdown */

countdown = 3;

let timer = setInterval(()=>{

countdown--;

if(countdown <= 0){
clearInterval(timer);
paused = false;
}

},1000);

}

/* Score display */

function updateScore(){

document.getElementById("score1").innerText = score1;
document.getElementById("score2").innerText = score2;

}

/* Draw paddle */

function drawRect(x,y,w,h){

ctx.fillStyle = "#00eaff";

ctx.beginPath();
ctx.roundRect(x,y,w,h,8);   // rounded corners
ctx.fill();

}

/* Draw ball + trail */

function drawBall(){

for(let i=0;i<ballTrail.length;i++){

let alpha = i / ballTrail.length;

ctx.beginPath();
ctx.arc(ballTrail[i].x, ballTrail[i].y, ballSize, 0, Math.PI*2);
ctx.fillStyle = "rgba(0,234,255," + alpha + ")";
ctx.fill();
ctx.closePath();

}

ctx.shadowBlur = 20;
ctx.shadowColor = "#00eaff";

ctx.beginPath();
ctx.arc(ballX, ballY, ballSize, 0, Math.PI*2);
ctx.fillStyle = "#00eaff";
ctx.fill();
ctx.closePath();

ctx.shadowBlur = 0;

}

/* Countdown display */

function drawCountdown(){

if(paused && countdown > 0){

ctx.fillStyle = "#00eaff";
ctx.font = "120px Arial";
ctx.textAlign = "center";
ctx.textBaseline = "middle";

ctx.fillText(countdown, canvas.width/2, canvas.height/2);

}

}

/* Draw everything */

function draw(){

ctx.clearRect(0,0,canvas.width,canvas.height);

drawRect(10,player1Y,paddleWidth,paddleHeight);
drawRect(canvas.width-20,player2Y,paddleWidth,paddleHeight);

drawBall();

drawCountdown();

}

/* Game loop */

function gameLoop(){

movePaddles();

/* AI only in single-player */

if(gameMode === "single"){
aiMove();
}

if(!paused){
moveBall();
}

draw();

requestAnimationFrame(gameLoop);

}

/* Winner */

function checkWinner(){

if(score1 >= 10 || score2 >= 10){

let player = localStorage.getItem("pingpongPlayer") || "Player";

let scores = JSON.parse(localStorage.getItem("pingpongScores")) || [];

scores.push({
name: player,
score: Math.max(score1,score2)
});

localStorage.setItem("pingpongScores",JSON.stringify(scores));

alert(player + " scored " + Math.max(score1,score2));

window.location.href = "index.html";

}

}

gameLoop();

/* Back to menu */

function goMenu(){
window.location.href = "index.html";
}