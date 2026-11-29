// 웹앱 주소. GitHub Pages 에 올린 뒤 실제 주소로 바꾸세요. 예: "https://아이디.github.io/Shadow1/"
// 지금 값은 두 폴더가 나란히 있을 때(내 컴퓨터, 같은 계정의 GitHub Pages) 바로 열리는 상대 경로예요.
const APP_URL = "../Shadow1/";

document.querySelectorAll("[data-app-link]").forEach((a) => {
  a.href = APP_URL;
});
// PDF로 저장할 때 버튼 옆에 실제 주소가 찍히도록
document.querySelectorAll("[data-print-url]").forEach((a) => {
  a.dataset.printUrl = a.href;
});

// PPT / 영상 페이지 전환 (주소 끝 #ppt, #video)
const pages = document.querySelectorAll("[data-page]");
const tabs = document.querySelectorAll("[data-tab]");
function showPage(id, scroll) {
  if (![...pages].some((p) => p.id === id)) id = "ppt";
  pages.forEach((p) => (p.hidden = p.id !== id));
  tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.tab === id));
  if (scroll) window.scrollTo({ top: 0, behavior: "instant" });
}
tabs.forEach((t) =>
  t.addEventListener("click", (e) => {
    e.preventDefault();
    history.replaceState(null, "", "#" + t.dataset.tab);
    showPage(t.dataset.tab, true);
  })
);
window.addEventListener("hashchange", () => showPage(location.hash.slice(1), true));
showPage(location.hash.slice(1), false);

// PPT 이미지 불러오기: slides/01.png 부터 없는 번호가 나올 때까지
(async () => {
  const box = document.getElementById("slides");
  const imgs = [];
  for (let i = 1; i <= 99; i++) {
    const src = "slides/" + String(i).padStart(2, "0") + ".png";
    const img = await new Promise((done) => {
      const im = new Image();
      im.onload = () => done(im);
      im.onerror = () => done(null);
      im.src = src;
    });
    if (!img) break;
    img.alt = "PPT " + i + "쪽";
    img.className = "slide";
    imgs.push(img);
  }
  if (imgs.length) box.replaceChildren(...imgs);
})();
