/**
 * 静态演示站交互：样例回放、规范页签、文档预览、输入拒发。
 * 全程不发起网络请求。
 */
(function () {
  const data = window.SHOWCASE;
  const transcript = document.getElementById("transcript");
  const specPanels = document.getElementById("spec-panels");
  const modal = document.getElementById("doc-modal");
  const docTitle = document.getElementById("doc-title");
  const docBody = document.getElementById("doc-body");
  const input = document.getElementById("composer-input");

  let playToken = 0;
  let skipRequested = false;
  let currentTab = "about";

  /**
   * 暂停指定毫秒。跳过动画时立即结束。
   */
  function wait(ms) {
    if (skipRequested) return Promise.resolve();
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  /**
   * 渲染一条对话到transcript。
   */
  function appendStep(step) {
    if (step.type === "status") {
      const wrap = document.createElement("div");
      wrap.className = "status";
      wrap.innerHTML = "<span></span>";
      wrap.firstChild.textContent = step.text;
      transcript.appendChild(wrap);
      transcript.scrollTop = transcript.scrollHeight;
      return;
    }

    const row = document.createElement("div");
    row.className = "msg " + (step.type === "user" ? "user" : "agent");

    const avatar = document.createElement("div");
    avatar.className = "avatar " + (step.type === "user" ? "user" : "agent");
    avatar.textContent = step.type === "user" ? "客" : "规";

    const col = document.createElement("div");
    const name = document.createElement("div");
    name.className = "msg-name";
    name.textContent = step.type === "user" ? "客户" : "行程规划Agent";

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    if (step.html) {
      bubble.innerHTML = step.html;
    } else {
      bubble.textContent = step.text;
    }

    if (step.doc) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "doc-card";
      card.dataset.doc = step.doc;
      const doc = data.docs[step.doc];
      card.innerHTML = "<b></b><small>点击查看静态行程正文 · 演示文档</small>";
      card.querySelector("b").textContent = doc.title;
      bubble.appendChild(card);
    }

    col.appendChild(name);
    col.appendChild(bubble);
    row.appendChild(avatar);
    row.appendChild(col);
    transcript.appendChild(row);
    transcript.scrollTop = transcript.scrollHeight;
  }

  /**
   * 回放指定样例。新的回放会取消上一次。
   */
  async function playDemo(id) {
    const token = ++playToken;
    skipRequested = false;
    transcript.innerHTML = "";
    const demo = data.demos[id];
    if (!demo) return;

    for (let i = 0; i < demo.steps.length; i += 1) {
      if (token !== playToken) return;
      appendStep(demo.steps[i]);
      const step = demo.steps[i];
      const delay = skipRequested ? 0 : step.type === "status" ? 700 : step.type === "user" ? 400 : 900;
      await wait(delay);
    }
  }

  /**
   * 切换规范页签。
   */
  function showTab(id) {
    currentTab = id;
    specPanels.innerHTML = data.tabs[id] || "";
    document.querySelectorAll(".tab").forEach(function (btn) {
      btn.classList.toggle("active", btn.dataset.tab === id);
    });
  }

  /**
   * 打开静态行程文档预览。
   */
  function openDoc(id) {
    const doc = data.docs[id];
    if (!doc) return;
    docTitle.textContent = doc.title;
    docBody.innerHTML = doc.html;
    modal.classList.remove("hidden");
  }

  /**
   * 关闭文档预览。
   */
  function closeDoc() {
    modal.classList.add("hidden");
  }

  /**
   * 把访客输入当作演示拒绝，不发送到任何服务。
   */
  function handleComposer(event) {
    event.preventDefault();
    const text = (input.value || "").trim();
    if (!text) return;
    input.value = "";
    appendStep({ type: "user", text: text });
    appendStep({ type: "agent", text: data.cannedReply });
  }

  document.querySelectorAll(".pill").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".pill").forEach(function (p) {
        p.classList.toggle("active", p === btn);
      });
      playDemo(btn.dataset.demo);
    });
  });

  document.querySelectorAll(".tab").forEach(function (btn) {
    btn.addEventListener("click", function () {
      showTab(btn.dataset.tab);
    });
  });

  document.getElementById("btn-skip").addEventListener("click", function () {
    skipRequested = true;
  });

  document.getElementById("composer").addEventListener("submit", handleComposer);

  transcript.addEventListener("click", function (event) {
    const card = event.target.closest(".doc-card");
    if (card) openDoc(card.dataset.doc);
  });

  document.getElementById("doc-close").addEventListener("click", closeDoc);
  modal.addEventListener("click", function (event) {
    if (event.target === modal) closeDoc();
  });

  showTab(currentTab);
  playDemo("nanjing");
})();
