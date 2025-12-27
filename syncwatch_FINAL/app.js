
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.4/firebase-app.js";
import { getDatabase, ref, set, push, onValue, onDisconnect } 
from "https://www.gstatic.com/firebasejs/10.12.4/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyCBcXOdPrmV0j5VpwmNSoWU_62J_7MRtg0",
  authDomain: "sync-watch-6089d.firebaseapp.com",
  databaseURL: "https://sync-watch-6089d-default-rtdb.firebaseio.com",
  projectId: "sync-watch-6089d",
  storageBucket: "sync-watch-6089d.firebasestorage.app",
  messagingSenderId: "681166635054",
  appId: "1:681166635054:web:7411a29e05abac6c8f5fbf"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const roomId = new URLSearchParams(location.search).get("room") || "room123";
roomInfo.textContent = "Room: " + roomId;

const uid = Math.random().toString(36).slice(2);

// JOIN
joinBtn.onclick = () => {
  if(!nameInput.value) return alert("Enter name");
  const userRef = ref(db,`rooms/${roomId}/users/${uid}`);
  set(userRef,{name:nameInput.value});
  onDisconnect(userRef).remove();
  joinScreen.style.display="none";
};

// USERS
onValue(ref(db,`rooms/${roomId}/users`), snap=>{
  users.innerHTML="";
  snap.forEach(u=>{
    const d=document.createElement("div");
    d.textContent="🟢 "+u.val().name;
    users.appendChild(d);
  });
});

// VIDEO
const videoRef = ref(db,`rooms/${roomId}/video`);
video.onplay=()=>sync(true);
video.onpause=()=>sync(false);
video.onseeked=()=>sync(!video.paused);

function sync(p){set(videoRef,{time:video.currentTime,playing:p});}

onValue(videoRef,s=>{
  const d=s.val(); if(!d) return;
  if(Math.abs(video.currentTime-d.time)>0.6) video.currentTime=d.time;
  if(d.playing && video.paused) video.play();
  if(!d.playing && !video.paused) video.pause();
});

// SOURCE
loadUrl.onclick=()=>{
  const url=videoUrl.value;
  if(url.includes("youtube.com")||url.includes("youtu.be")){
    video.style.display="none";
    ytFrame.style.display="block";
    ytFrame.src="https://www.youtube.com/embed/"+url.split("v=")[1];
  }else{
    ytFrame.style.display="none";
    video.style.display="block";
    video.src=url;
  }
};

videoFile.onchange=()=>{
  ytFrame.style.display="none";
  video.style.display="block";
  video.src=URL.createObjectURL(videoFile.files[0]);
};

// CHAT
sendBtn.onclick=()=>{
  if(!chatInput.value) return;
  push(ref(db,`rooms/${roomId}/chat`),{text:chatInput.value});
  chatInput.value="";
};

onValue(ref(db,`rooms/${roomId}/chat`), s=>{
  chat.innerHTML="";
  s.forEach(m=>{
    const d=document.createElement("div");
    d.textContent=m.val().text;
    chat.appendChild(d);
  });
});

// MIC (local toggle indicator)
let mic=true;
micBtn.onclick=()=>{
  mic=!mic;
  micBtn.textContent=mic?"🎤 Mic":"🎤 Muted";
};

speakerBtn.onclick=()=>{
  video.muted=!video.muted;
};
