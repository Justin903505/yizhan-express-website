const packagesEl = document.querySelector("#packages");
let packageCount = 0;
const roundHalf = (n) => Math.ceil(n * 2) / 2;
function addPackage() {
  packageCount++;
  const row = document.createElement("div");
  row.className = "package-row";
  row.innerHTML = `<div class="package-number">${packageCount}</div><label>实际重量<input class="weight" type="number" min="0" step="0.1" placeholder="0"></label><label>长<input class="length" type="number" min="0" step="0.1" placeholder="0"></label><label>宽<input class="width" type="number" min="0" step="0.1" placeholder="0"></label><label>高<input class="height" type="number" min="0" step="0.1" placeholder="0"></label><button class="remove-package" aria-label="删除这件行李">×</button>`;
  packagesEl.appendChild(row);
  row
    .querySelectorAll("input")
    .forEach((i) => i.addEventListener("input", calculate));
  row.querySelector(".remove-package").addEventListener("click", () => {
    if (packagesEl.children.length > 1) {
      row.remove();
      renumber();
      calculate();
    }
  });
}
function renumber() {
  [...packagesEl.children].forEach(
    (r, i) => (r.querySelector(".package-number").textContent = i + 1),
  );
  packageCount = packagesEl.children.length;
}
function calculate() {
  const route = document.querySelector("#route").value;
  const wu = document.querySelector("#weight-unit").value;
  const su = document.querySelector("#size-unit").value;
  let total = 0;
  [...packagesEl.children].forEach((row) => {
    let actual = +row.querySelector(".weight").value || 0;
    let l = +row.querySelector(".length").value || 0,
      w = +row.querySelector(".width").value || 0,
      h = +row.querySelector(".height").value || 0;
    if (wu === "kg") actual *= 2.20462262;
    if (su === "cm") {
      l /= 2.54;
      w /= 2.54;
      h /= 2.54;
    }
    const divisor = route === "china" ? 166 : 160;
    const dimensional = (l * w * h) / divisor;
    let charge = roundHalf(Math.max(actual, dimensional));
    if (route === "china" && (actual || dimensional))
      charge = Math.max(15, charge);
    total += charge;
  });
  const rate = route === "china" ? 6.9 : 4;
  document.querySelector("#total-weight").textContent =
    `${total.toFixed(1)} lb`;
  document.querySelector("#total-price").textContent =
    `CAD $${(total * rate).toFixed(2)}`;
  document.querySelector("#formula-note").textContent =
    route === "china"
      ? "中国线 CAD $6.90/lb；体积重 = 长 × 宽 × 高 ÷ 166；每件最低计费 15 lb。"
      : "美国线 CAD $4.00/lb；体积重 = 长 × 宽 × 高 ÷ 160。";
}
document.querySelector("#add-package").addEventListener("click", addPackage);
["route", "weight-unit", "size-unit"].forEach((id) =>
  document.querySelector("#" + id).addEventListener("change", calculate),
);
addPackage();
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
document.querySelector(".notice-close").addEventListener("click", () => {
  noticeModal.classList.remove("show");
  noticeModal.setAttribute("aria-hidden", "true");
});
noticeModal.addEventListener("click", (event) => {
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
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 1800);
  }),
);
const menu = document.querySelector(".menu-toggle"),
  nav = document.querySelector(".nav");
menu.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
});
nav
  .querySelectorAll("a")
  .forEach((a) =>
    a.addEventListener("click", () => nav.classList.remove("open")),
  );
