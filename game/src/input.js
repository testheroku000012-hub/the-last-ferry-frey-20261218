// The Last Ferry — keyboard and mouse input: click a card or press its number,
// E / Enter ends the turn, Space starts or restarts.

export function bindInput(root, actions) {
  root.addEventListener("click", (event) => {
    const card = event.target.closest("[data-uid]");
    if (card && actions.onCard) { actions.onCard(card.dataset.uid); return; }
    if (event.target.closest("#endturn")) actions.onEndTurn();
    else if (event.target.closest("#start")) actions.onStart();
    else if (event.target.closest("#again")) actions.onRestart();
  });
  window.addEventListener("keydown", (event) => {
    if (/^[1-7]$/.test(event.key)) actions.onCardIndex(Number(event.key) - 1);
    else if (event.key === "e" || event.key === "E" || event.key === "Enter") actions.onEndTurn();
    else if (event.key === " ") { event.preventDefault(); actions.onStartOrRestart(); }
  });
}
