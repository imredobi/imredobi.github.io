(function () {
  var ROUND_SECONDS = 20;
  var SIZE = 48;

  var field = document.getElementById("field");
  var target = document.getElementById("target");
  var startButton = document.getElementById("start");
  var scoreEl = document.getElementById("score");
  var timeEl = document.getElementById("time");

  var score = 0;
  var timeLeft = ROUND_SECONDS;
  var timer = null;

  function moveTarget() {
    var maxX = Math.max(0, field.clientWidth - SIZE);
    var maxY = Math.max(0, field.clientHeight - SIZE);
    target.style.left = Math.floor(Math.random() * (maxX + 1)) + "px";
    target.style.top = Math.floor(Math.random() * (maxY + 1)) + "px";
  }

  function start() {
    score = 0;
    timeLeft = ROUND_SECONDS;
    scoreEl.textContent = score;
    timeEl.textContent = timeLeft;
    startButton.hidden = true;
    target.hidden = false;
    moveTarget();
    timer = setInterval(tick, 1000);
  }

  function tick() {
    timeLeft -= 1;
    timeEl.textContent = timeLeft;
    if (timeLeft <= 0) end();
  }

  function end() {
    clearInterval(timer);
    timer = null;
    target.hidden = true;
    startButton.textContent = "Score: " + score + " (play again)";
    startButton.hidden = false;
  }

  target.addEventListener("click", function () {
    score += 1;
    scoreEl.textContent = score;
    moveTarget();
  });

  startButton.addEventListener("click", start);
})();
