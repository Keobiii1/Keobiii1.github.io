// Inside my portfolio the game runs in a frame. There, pages replace each other so one Back always leaves the game.
function openPage(page) {
  if (window.parent !== window) window.location.replace(page);
  else window.location.href = page;
}

function openPage2() {
  document.getElementById('page1').style.display = 'none';
  document.getElementById('page2').style.display = 'block';
}

function exitGame() {
  if (confirm('Are you sure you want to exit?')) {
      if (window.parent !== window) window.parent.postMessage('leave-game', location.origin); // running inside my portfolio
      else location.href = '../index.html#tictactoe';
  }
}

function startHumanGame() {
  openPage("game.html");
}

function showDifficultyPopup() {
  document.getElementById('page2').style.display = 'none';
  document.getElementById('aiDifficultyPopup').style.display = 'block';
}

function startAIGame(difficulty) {
  // Logic to start the AI game with the selected difficulty
  let targetPage;

  switch (difficulty) {
      case 'Easy':
          targetPage = 'gameEasy.html';
          break;
      case 'Difficult':
          targetPage = 'gameDifficult.html';
          break;
      case 'Expert':
          targetPage = 'gameExpert.html';
          break;
  }

  if (targetPage) {
      openPage(targetPage);
  }
}

function goBack() {
  const currentPage2 = document.getElementById('page2');
  const currentDifficultyPopup = document.getElementById('aiDifficultyPopup');

  if (currentDifficultyPopup.style.display === 'block') {
      currentDifficultyPopup.style.display = 'none';
      currentPage2.style.display = 'block';
  } else if (currentPage2.style.display === 'block') {
      document.getElementById('page1').style.display = 'block';
      currentPage2.style.display = 'none';
  }
}

// Add the following event listener for the reset button
document.getElementById('but')?.addEventListener('click', resetGame);