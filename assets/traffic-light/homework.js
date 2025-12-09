const red = document.getElementById("red");
const yellow = document.getElementById("yellow");
const green = document.getElementById("green");
const phaseText = document.getElementById("phase");

const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");
const nextBtn = document.getElementById("next");

const phases = [
  { name: "Red", lights: [true, false, false] },
  { name: "Red & Yellow", lights: [true, true, false] },
  { name: "Green", lights: [false, false, true] },
  { name: "Yellow", lights: [false, true, false] }
];

let current = 0;
let timer = null;

function showPhase(index) {
  red.classList.toggle("on", phases[index].lights[0]);
  yellow.classList.toggle("on", phases[index].lights[1]);
  green.classList.toggle("on", phases[index].lights[2]);
  phaseText.textContent = phases[index].name;
}

function nextPhase() {
  current = (current + 1) % phases.length;
  showPhase(current);
}

function startAuto() {
  if (timer) return;
  timer = setInterval(nextPhase, 2000);
}

function stopAuto() {
  clearInterval(timer);
  timer = null;
}

startBtn.addEventListener("click", startAuto);
stopBtn.addEventListener("click", stopAuto);
nextBtn.addEventListener("click", () => {
  stopAuto();
  nextPhase();
});

showPhase(current);
