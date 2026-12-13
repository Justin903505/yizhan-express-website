const modal = document.querySelector("#wechat-modal");
document.querySelectorAll(".open-wechat").forEach((b) =>
  b.addEventListener("click", () => {
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
  }),
);
document.querySelector(".modal-close").addEventListener("click", () => {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
});
modal.addEventListener("click", (e) => {
  if (e.target === modal) document.querySelector(".modal-close").click();
});
const noticeModal = document.querySelector("#notice-modal");
document.querySelectorAll(".open-notice").forEach((button) =>
  button.addEventListener("click", () => {
    noticeModal.classList.add("show");
    noticeModal.setAttribute("aria-hidden", "false");
  }),
);
document.querySelector(".notice-close")?.addEventListener("click", () => {
  noticeModal.classList.remove("show");
  noticeModal.setAttribute("aria-hidden", "true");
});
noticeModal?.addEventListener("click", (event) => {
  if (event.target === noticeModal)
    document.querySelector(".notice-close").click();
});
document.querySelectorAll(".copy-wechat").forEach((b) =>
  b.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("yizhanexpress");
    } catch {
      const t = document.createElement("textarea");
      t.value = "yizhanexpress";
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    const toast = document.querySelector(".toast");
    if (toast) {
      toast.classList.add("show");
      setTimeout(() => toast.classList.remove("show"), 1800);
    }
  }),
);
const menu = document.querySelector(".menu-toggle"),
  nav = document.querySelector(".nav");
menu?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
});
nav?.querySelectorAll("a")
  .forEach((a) =>
    a.addEventListener("click", () => nav.classList.remove("open")),
  );

// About gallery: chunked video loader (videos stored as parts for deployment)
document.querySelectorAll(".about-video").forEach((fig) => {
  const btn = fig.querySelector(".about-play");
  const video = fig.querySelector("video");
  btn?.addEventListener("click", async () => {
    if (video.src) { video.play(); return; }
    const base = fig.dataset.video;
    const parts = Number(fig.dataset.parts);
    fig.classList.add("loading");
    const chunks = [];
    for (let i = 0; i < parts; i++) {
      btn.textContent = Math.round((i / parts) * 100) + "%";
      const r = await fetch(`${base}/part-${String(i).padStart(3, "0")}.bin`);
      chunks.push(await r.arrayBuffer());
    }
    video.src = URL.createObjectURL(new Blob(chunks, { type: "video/mp4" }));
    video.controls = true;
    btn.remove();
    video.play();
  });
});
