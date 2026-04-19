function saveSettings(){

let difficulty = document.getElementById("difficulty").value;
let sound = document.getElementById("soundToggle").checked;

let settings = {
difficulty: difficulty,
sound: sound
};

localStorage.setItem("pingpongSettings", JSON.stringify(settings));

alert("Settings saved!");

}

function goMenu(){
window.location.href = "index.html";
}