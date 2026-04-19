const { app, BrowserWindow } = require("electron")

function createWindow(){

const win = new BrowserWindow({
width:1000,
height:700,
fullscreen:true,
autoHideMenuBar:true
})

win.loadFile("splash.html")

}

app.whenReady().then(createWindow)