const modal = document.querySelector("#wechat-modal");
const closeButton = modal.querySelector(".modal-close");

document.querySelectorAll(".open-wechat").forEach((button) => {
  button.addEventListener("click", () => {
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
  });
});

function closeModal() {
  modal.classList.remove("show");
  modal.setAttribute("aria-hidden", "true");
}

closeButton.addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

document.querySelectorAll(".copy-wechat").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("yizhanexpress");
    } catch {
      const text = document.createElement("textarea");
      text.value = "yizhanexpress";
      document.body.appendChild(text);
      text.select();
      document.execCommand("copy");
      text.remove();
    }
    const toast = document.querySelector(".toast");
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 1800);
  });
});
