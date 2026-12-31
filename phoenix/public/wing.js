// The wing. It has seven feathers, and one lights up for each day in a row. You don't need to read this one.

const turns = [-74, -49, -24, 0, 24, 49, 74];
const lengths = [142, 178, 204, 216, 204, 178, 142];
const order = [3, 2, 4, 1, 5, 0, 6]; // The middle one lights up first

export function growWing(box, streak) {
  box.innerHTML = `<svg viewBox="-230 -262 460 282">
    <defs><linearGradient id="fire" x1="0" y1="1" x2="0" y2="0"><stop stop-color="#b3350c"/><stop offset=".5" stop-color="#ee6c1c"/><stop offset="1" stop-color="#fbc04d"/></linearGradient></defs>
    ${turns.map((turn, i) => {
      const long = lengths[i], wide = 35;
      return `<g transform="rotate(${turn}) translate(0 -30)"><g class="feather" style="--n:${i}">
        <path class="off" d="M0 0C${wide} ${-long * 0.3} ${wide * 0.92} ${-long * 0.78} 0 ${-long}C${-wide * 0.92} ${-long * 0.78} ${-wide} ${-long * 0.3} 0 0Z"/>
        <path class="on" fill="url(#fire)" d="M0 0C${wide} ${-long * 0.3} ${wide * 0.92} ${-long * 0.78} 0 ${-long}C${-wide * 0.92} ${-long * 0.78} ${-wide} ${-long * 0.3} 0 0Z"/>
        <path class="quill" d="M0 -8V${-long * 0.8}"/></g></g>`;
    }).join("")}</svg>`;
  const feathers = [...box.querySelectorAll(".feather")];

  // page.js puts the number on the page. Whenever it changes, so does the wing.
  const show = () => {
    const days = Number(streak.textContent) || 0;
    order.forEach((feather, i) => {
      feathers[feather].style.setProperty("--wait", `${i * 90}ms`);
      feathers[feather].classList.toggle("lit", i < days);
    });
  };
  new MutationObserver(show).observe(streak, { childList: true, characterData: true, subtree: true });
  show();
  return { busy: (yes) => box.classList.toggle("busy", yes) };
}
