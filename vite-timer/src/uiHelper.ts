//警告メッセージ表示（連続表示対策済み）、ループ入力設定、タブ切替

const messageTimers = new Map<string, ReturnType<typeof setTimeout>>();

export const showSystemMessage = (
  elementId: string,
  message: string,
  durationMs: number = 3000
): void => {
  const el = document.getElementById(elementId);
  if (!el) return;

  const prevTimer = messageTimers.get(elementId);
  if (prevTimer !== undefined) {
    clearTimeout(prevTimer);
  }

  el.textContent = `> ${message}`;
  el.classList.add("visible");

  const timerId = setTimeout(() => {
    el.classList.remove("visible");
    messageTimers.delete(elementId);
  }, durationMs);

  messageTimers.set(elementId, timerId);
};

export const setupLoopingInput = (
  id: string,
  minLimit: number,
  maxLimit: number
): void => {
  const el = document.getElementById(id) as HTMLInputElement | null;
  if (!el) return;

  el.addEventListener("input", () => {
    // 3桁以上の入力時は末尾（下位）の2桁を取得
    if (el.value.length > 2) {
      el.value = el.value.slice(-2);
    }

    let val = parseInt(el.value, 10);

    if (isNaN(val)) {
      el.value = "0";
      return;
    }

    // ループ処理
    if (val >= maxLimit) val = 0;
    if (val <= minLimit) val = maxLimit - 1;

    // 数値の正規化（先頭の不要な0を除去）
    el.value = val.toString();
  });

  el.addEventListener("blur", () => {
    if (el.value === "") el.value = "0";
  });
};

export const setupTabs = (): void => {
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const target = button.getAttribute("data-tab");

      tabButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      tabContents.forEach((content) => {
        content.classList.remove("active");
        if (content.id === target) {
          content.classList.add("active");
        }
      });
    });
  });
};