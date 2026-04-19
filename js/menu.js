function getPlayer(){

let name = document.getElementById("playerName").value;

if(name === ""){
name = "Player";
}

localStorage.setItem("pingpongPlayer", name);

}

function startSingle() {

getPlayer();

window.location.href = "game.html?mode=single";

}

function startTwo() {

getPlayer();

window.location.href = "game.html?mode=two";

}

function leaderboard() {
window.location.href = "leaderboard.html";
}

function options() {
window.location.href = "options.html";
}