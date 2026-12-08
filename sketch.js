// 웹앱 주소 (웹앱 저장소 Fromo 의 GitHub Pages)
const APP_URL = "https://seohj42.github.io/Fromo/";
// 이 아카이브 사이트 주소 (PDF 첫 장과 마지막 장에 찍힘)
const ARCHIVE_URL = "https://seohj42.github.io/interactive2-archive-FROMO/#ppt";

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

// PPT 이미지 불러오기: slides/01.jpg 부터 없는 번호가 나올 때까지
(async () => {
  const box = document.getElementById("slides");
  const imgs = [];
  for (let i = 1; i <= 99; i++) {
    const src = "slides/" + String(i).padStart(2, "0") + ".jpg";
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
  buildPrintDoc(imgs.map((im) => im.src));
})();

// PDF 저장용 화면: 상단 바가 있는 홈페이지 한 장씩 (슬라이드마다 한 장 + 영상 한 장)
function buildPrintDoc(slideSrcs) {
  const doc = document.createElement("div");
  doc.className = "print-doc";
  doc.setAttribute("aria-hidden", "true");
  const top = document.querySelector("body > .top");

  function sheet(tab, ...children) {
    const el = document.createElement("section");
    el.className = "sheet";
    const head = top.cloneNode(true);
    head.querySelectorAll("[data-tab]").forEach((t) => t.classList.toggle("is-active", t.dataset.tab === tab));
    const body = document.createElement("div");
    body.className = "sheet-body";
    body.append(...children);
    el.append(head, body);
    doc.append(el);
  }

  slideSrcs.forEach((src, i) => {
    const head = document.createElement("div");
    head.className = "page-head";
    head.innerHTML = '<h2 class="page-title">PPT</h2><span class="page-count"></span>';
    head.lastChild.textContent = i + 1 + " / " + slideSrcs.length;
    const img = new Image();
    img.src = src;
    img.alt = "";
    img.className = "slide";
    if (i === 0) {
      const site = document.createElement("p");
      site.className = "site-url";
      site.innerHTML = '아카이브 사이트 <a></a>';
      site.lastChild.href = ARCHIVE_URL;
      site.lastChild.textContent = ARCHIVE_URL;
      sheet("ppt", head, site, img);
    } else {
      sheet("ppt", head, img);
    }
  });

  const video = document.getElementById("video");
  const title = video.querySelector(".page-title").cloneNode(true);
  const link = video.querySelector(".print-link").cloneNode(true);
  const thumb = document.createElement("span");
  thumb.className = "thumb";
  thumb.append(link.querySelector("img"));
  link.prepend(thumb);
  const actions = video.querySelector(".page-actions").cloneNode(true);
  // 웹앱 열기 옆에 아카이브 사이트 바로가기
  const row = document.createElement("div");
  row.className = "print-buttons";
  const siteBtn = document.createElement("a");
  siteBtn.className = "btn btn-ghost";
  siteBtn.href = ARCHIVE_URL;
  siteBtn.dataset.printUrl = ARCHIVE_URL;
  siteBtn.textContent = "아카이브 사이트";
  const appBtn = actions.querySelector(".btn");
  appBtn.replaceWith(row);
  row.append(appBtn, siteBtn);
  sheet("video", title, link, actions);

  document.querySelector(".print-doc")?.remove();
  document.body.append(doc);
}
