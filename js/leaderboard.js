const table = document.getElementById("leaderboardTable")

let scores = JSON.parse(localStorage.getItem("pingpongScores")) || []

scores.sort((a,b)=> b.score - a.score)

for(let i=0;i<scores.length && i<10;i++){

let row = table.insertRow()

let rank = row.insertCell(0)
let name = row.insertCell(1)
let score = row.insertCell(2)

rank.innerText = i+1
name.innerText = scores[i].name
score.innerText = scores[i].score

}

// Back to menu
function goMenu(){
window.location.href = "index.html"
}