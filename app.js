/* 
=============================
🔥 Firebase Setup
1. Go to firebase.google.com
2. Create project
3. Enable Google Authentication
4. Enable Firestore Database
5. Paste your config below
=============================
*/

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  setDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "YOUR_KEY",
  authDomain: "YOUR_DOMAIN",
  projectId: "YOUR_PROJECT_ID"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

/* Elements */
const hero = document.getElementById("hero");
const appUI = document.getElementById("app");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");
const userPhoto = document.getElementById("userPhoto");
const userName = document.getElementById("userName");
const userList = document.getElementById("userList");
const msgInput = document.getElementById("msgInput");
const sendBtn = document.getElementById("sendBtn");
const messages = document.getElementById("messages");
const emojiBtn = document.getElementById("emojiBtn");

let currentUser;

/* Login */
loginBtn.onclick = async () => {
  const provider = new GoogleAuthProvider();
  await signInWithPopup(auth, provider);
};

/* Logout */
logoutBtn.onclick = () => signOut(auth);

/* Auth State */
onAuthStateChanged(auth, async user => {
  if (!user) {
    hero.classList.remove("hidden");
    appUI.classList.add("hidden");
    return;
  }

  currentUser = user;

  hero.classList.add("hidden");
  appUI.classList.remove("hidden");

  userPhoto.src = user.photoURL;
  userName.textContent = user.displayName;

  await setDoc(doc(db, "users", user.uid), {
    name: user.displayName
  });

  loadUsers();
  loadMessages();
});

/* Send Message */
async function sendMessage() {
  const text = msgInput.value.trim();
  if (!text) return;

  await addDoc(collection(db, "messages"), {
    text,
    name: currentUser.displayName,
    uid: currentUser.uid,
    time: Date.now()
  });

  msgInput.value = "";
}

sendBtn.onclick = sendMessage;
msgInput.addEventListener("keydown", e => {
  if (e.key === "Enter") sendMessage();
});

/* Emoji */
emojiBtn.onclick = () => {
  msgInput.value += " 🌹";
  msgInput.focus();
};

/* Realtime Messages */
function loadMessages() {
  const q = query(collection(db, "messages"), orderBy("time"));

  onSnapshot(q, snapshot => {
    messages.innerHTML = "";

    snapshot.forEach(doc => {
      const m = doc.data();

      const div = document.createElement("div");
      div.className = "msg " + (m.uid === currentUser.uid ? "me" : "other");
      div.textContent = `${m.name}: ${m.text}`;

      messages.appendChild(div);
    });

    messages.scrollTop = messages.scrollHeight;
  });
}

/* Realtime Users */
function loadUsers() {
  onSnapshot(collection(db, "users"), snap => {
    userList.innerHTML = "";

    snap.forEach(u => {
      const li = document.createElement("li");
      li.textContent = "🌹 " + u.data().name;
      userList.appendChild(li);
    });
  });
}
