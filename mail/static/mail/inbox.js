const user_email = JSON.parse(
  document.getElementById("user_email").textContent
);
const user_firstn = JSON.parse(
  document.getElementById("first_name").textContent
);
const user_lastn = JSON.parse(
  document.getElementById("last_name").textContent
);

let activeEditor = null;
let currentMailbox = "inbox";
let currentTab = "primary";
let messengerMode = false;
let cachedEmails = [];

document.addEventListener("DOMContentLoaded", function () {
  history.replaceState({ mailbox: "inbox" }, "Default state", "#inbox");

  window.addEventListener("popstate", (e) => {
    if (!e.state) return;
    if (e.state.query) {
      load_mailbox("search", e.state.query);
    } else if (e.state.email) {
      let doc = new DOMParser().parseFromString(e.state.element, "text/html");
      veiw_email(e.state.email, doc, e.state.mail);
    } else if (e.state.mailbox !== null) {
      if (e.state.mailbox !== "compose") {
        load_mailbox(e.state.mailbox);
      } else {
        compose_email();
      }
    }
  });

  // Sidebar toggler (collapse on desktop, drawer on mobile)
  $("#sidebarCollapse").on("click", function () {
    if ($(window).width() <= 768) {
      $("#sidebar").toggleClass("side_active");
      $(".overlay").toggleClass("over_active");
    } else {
      $("#sidebar").toggleClass("side_collapsed");
    }
  });

  $(".overlay").on("click", function () {
    $("#sidebar").removeClass("side_active");
    $(".overlay").removeClass("over_active");
  });

  // Nav-links click
  $(".nav-link").each(function () {
    var link = this;
    link.addEventListener("click", function () {
      history.pushState({ mailbox: link.id }, "", `./#${link.id}`);
      load_mailbox(link.id);
    });
  });

  // User avatar initials & color
  let avatars = document.querySelectorAll(".user-icon");
  avatars.forEach((avatar) => {
    avatar.style.backgroundColor = calculateColor(user_email);
    avatar.innerHTML = (user_firstn || user_email).charAt(0).toUpperCase();
  });

  // Search bar
  document.querySelector(".srch-form").addEventListener("submit", (e) => {
    e.preventDefault();
    let srch_query = document.querySelector(".srch-inp").value.trim();
    if (srch_query.length > 0) {
      history.pushState(
        { query: srch_query },
        "",
        `./#search/${srch_query}`
      );
      load_mailbox("search", srch_query);
    }
  });

  // Compose button
  document.querySelector("#compose").addEventListener("click", () => {
    compose_email();
  });

  // Compose modal controls
  const composeModal = document.querySelector("#compose-view");
  document.querySelector("#compose-minimize").addEventListener("click", () => {
    composeModal.classList.toggle("compose-minimized");
  });

  const closeCompose = () => {
    composeModal.style.display = "none";
    composeModal.classList.remove("compose-minimized");
    if (activeEditor) {
      activeEditor.destroy().catch(() => {});
      activeEditor = null;
    }
  };

  document.querySelector("#compose-close").addEventListener("click", closeCompose);
  document.querySelector("#compose-discard").addEventListener("click", () => {
    closeCompose();
    custm_alert("Draft discarded");
  });

  const messengerBtn = document.querySelector("#messengerToggle");
  if (messengerBtn) {
    messengerBtn.addEventListener("click", () => {
      toggleMessengerMode(true);
    });
  }

  // Load default inbox
  load_mailbox("inbox");
});

function compose_email(email = null, status = "") {
  tog_menu();
  const composeModal = document.querySelector("#compose-view");
  composeModal.style.display = "flex";
  composeModal.classList.remove("compose-minimized");

  if (activeEditor) {
    activeEditor.destroy().catch(() => {});
    activeEditor = null;
  }

  document.querySelector("#title").textContent = "New Message";
  document.querySelector("#compose-recipients").value = "";
  document.querySelector("#compose-subject").value = "";
  document.querySelector("#compose-body").innerHTML = "";

  if (email !== null && status === "reply") {
    document.querySelector("#title").textContent = "Reply";
    document.querySelector("#compose-recipients").value = email.sender;
    document.querySelector("#compose-subject").value = email.subject.startsWith("Re:")
      ? email.subject
      : `Re: ${email.subject}`;
  } else if (email !== null && status === "forward") {
    document.querySelector("#title").textContent = "Forward";
    document.querySelector("#compose-subject").value = email.subject.startsWith("Fwd:")
      ? email.subject
      : `Fwd: ${email.subject}`;
    document.querySelector("#compose-recipients").focus();
  }

  BalloonEditor.create(document.querySelector("#compose-body"))
    .then((editor) => {
      activeEditor = editor;
      editor.setData("");
      if (email !== null && status === "reply") {
        editor.setData(
          `<p>On ${email.timestamp} ${email.sender} wrote:</p>${email.body}`
        );
      } else if (email !== null && status === "forward") {
        editor.setData(
          `<p>---------- Forwarded message ---------</p>
           <p>From: <strong>${email.username}</strong> &lt;${email.sender}&gt;</p>
           <p>Date: ${email.timestamp}</p>
           <p>Subject: ${email.subject}</p>
           <p>To: ${email.recipients}</p>
           ${email.body}`
        );
      }
    })
    .catch((error) => {
      console.error(error);
    });

  document.querySelector("#compose-form").onsubmit = (e) => {
    e.preventDefault();
    const recipients = document.querySelector("#compose-recipients").value;
    const subject = document.querySelector("#compose-subject").value;
    let body = activeEditor
      ? activeEditor.getData()
      : document.querySelector("#compose-body").innerHTML;

    fetch("/emails", {
      method: "POST",
      body: JSON.stringify({
        recipients: recipients,
        subject: subject,
        body: body,
      }),
    })
      .then((response) => response.json())
      .then((result) => {
        if (!result.error) {
          composeModal.style.display = "none";
          if (activeEditor) {
            activeEditor.destroy().catch(() => {});
            activeEditor = null;
          }
        }
        custm_alert(result);
      });

    return false;
  };
}

function classifyEmailTab(email) {
  const s = (email.sender || "").toLowerCase();
  const subj = (email.subject || "").toLowerCase();
  if (
    s.includes("amazon") ||
    s.includes("vercel") ||
    s.includes("ycombinator") ||
    subj.includes("deals") ||
    subj.includes("invoice") ||
    subj.includes("digest") ||
    subj.includes("offer")
  ) {
    return "promotions";
  }
  if (
    s.includes("linkedin") ||
    s.includes("figma") ||
    s.includes("github")
  ) {
    return "social";
  }
  return "primary";
}

function load_mailbox(mailbox, query = "") {
  tog_menu();
  currentMailbox = mailbox;

  if (mailbox !== "search") {
    $(".nav-link").removeClass("active");
    $(`#${mailbox}`).addClass("active");
  }

  document.querySelector("#emails-view").style.display = "flex";
  document.querySelector("#check-email").style.display = "none";

  const emailsView = document.querySelector("#emails-view");
  emailsView.innerHTML = `
    <div class="gmail-toolbar">
      <div class="gmail-toolbar-left">
        <button type="button" class="gmail-icon-btn" id="select-all-btn" title="Select">
          <span class="material-symbols-outlined">check_box_outline_blank</span>
        </button>
        <button type="button" class="gmail-icon-btn" id="refresh-btn" title="Refresh">
          <span class="material-symbols-outlined">refresh</span>
        </button>
        <button type="button" class="gmail-icon-btn" title="More">
          <span class="material-symbols-outlined">more_vert</span>
        </button>
      </div>
      <div class="gmail-toolbar-right">
        <span class="pagination-text" id="pagination-info">Loading...</span>
        <button type="button" class="gmail-icon-btn" title="Newer" disabled>
          <span class="material-symbols-outlined">chevron_left</span>
        </button>
        <button type="button" class="gmail-icon-btn" title="Older" disabled>
          <span class="material-symbols-outlined">chevron_right</span>
        </button>
      </div>
    </div>
    ${
      mailbox === "inbox"
        ? `
      <div class="gmail-tabs">
        <div class="gmail-tab ${currentTab === "primary" ? "active" : ""}" data-tab="primary">
          <span class="material-symbols-outlined">inbox</span>
          <span>Primary</span>
        </div>
        <div class="gmail-tab ${currentTab === "promotions" ? "active" : ""}" data-tab="promotions">
          <span class="material-symbols-outlined">sell</span>
          <span>Promotions</span>
        </div>
        <div class="gmail-tab ${currentTab === "social" ? "active" : ""}" data-tab="social">
          <span class="material-symbols-outlined">group</span>
          <span>Social</span>
        </div>
      </div>`
        : ""
    }
    <div class="emails-list-scroll" id="emails-list">
      <div class="d-flex justify-content-center spin my-5">
        <div class="spinner-border text-primary" role="status">
          <span class="sr-only">Loading...</span>
        </div>
      </div>
    </div>
  `;

  document.querySelector("#refresh-btn").addEventListener("click", () => {
    load_mailbox(mailbox, query);
  });

  if (mailbox === "inbox") {
    document.querySelectorAll(".gmail-tab").forEach((tabEl) => {
      tabEl.addEventListener("click", () => {
        currentTab = tabEl.dataset.tab;
        load_mailbox("inbox");
      });
    });
  }

  let fetchPath = mailbox === "search" ? `search/${query}` : mailbox;

  fetch(`/emails/${fetchPath}`)
    .then((response) => response.json())
    .then((emails) => {
      const listContainer = document.querySelector("#emails-list");
      listContainer.innerHTML = "";
      if (Array.isArray(emails)) {
        cachedEmails = emails;
      }

      if (emails.error) {
        document.querySelector("#pagination-info").textContent = "0 of 0";
        listContainer.innerHTML = `
          <div class="empty-state">
            <span class="material-symbols-outlined">search_off</span>
            <div>${emails.error} for "${query}"</div>
          </div>`;
        return;
      }

      // Update inbox unread count badge when viewing inbox
      if (mailbox === "inbox") {
        const unreadCount = emails.filter((em) => !em.read).length;
        const badge = document.querySelector("#inbox-unread-count");
        if (badge) {
          badge.textContent = unreadCount > 0 ? unreadCount : "";
        }
      }

      // Filter by tab on inbox (Primary shows all or primary; if user clicks Promotions/Social, filter those)
      let visibleEmails = emails;
      if (mailbox === "inbox" && currentTab !== "primary") {
        visibleEmails = emails.filter(
          (em) => classifyEmailTab(em) === currentTab
        );
      }

      const total = visibleEmails.length;
      document.querySelector("#pagination-info").textContent =
        total > 0 ? `1–${total} of ${total}` : "0 of 0";

      if (visibleEmails.length === 0) {
        listContainer.innerHTML = `
          <div class="empty-state">
            <span class="material-symbols-outlined">inbox</span>
            <div>No conversations in ${mailbox === "inbox" ? currentTab : mailbox}.</div>
          </div>`;
        return;
      }

      visibleEmails.forEach((email) => {
        const element = document.createElement("div");
        element.classList.add("single-mail");
        if (!email.read) {
          element.classList.add("unread");
        } else {
          element.classList.add("light");
        }

        let sender = email.username || email.sender;
        let sendto = email.recipients.slice(0);
        if (sendto.includes(sender)) {
          let index = sendto.indexOf(email.username);
          sendto[index] = "me";
          sender = "me";
        }
        if (user_email === email.sender) {
          sender = "me";
        }
        if (mailbox === "sent") {
          sender = `To: ${sendto.join(", ")}`;
        }

        let archive_stat = email.archived ? "Unarchive" : "Archive";
        let star_stat = email.starred ? "Starred" : "Not starred";
        let del_stat = email.deleted ? "Restore" : "Delete";
        let mark_read_stat = !email.read ? "Mark as read" : "Mark as unread";

        let archive_icon = email.archived
          ? `<span class="material-symbols-outlined">unarchive</span>`
          : `<span class="material-symbols-outlined">archive</span>`;
        let mark_class = email.read ? "fa-envelope-open" : "fa-envelope";
        let star_class = email.starred ? "fas" : "far";
        let del_class = email.deleted ? "fa-recycle" : "fa-trash";
        let del_forever =
          mailbox === "trash"
            ? `<li class="btn-item del_forever" data-toggle="tooltip" data-placement="bottom" title="Delete forever"><i class="fas fa-trash"></i></li>`
            : "";

        const plainBody = email.body.replace(/<(.|\n)*?>/gi, " ").trim();
        const subjectText =
          email.subject && email.subject.length > 0
            ? email.subject
            : "(no subject)";

        element.innerHTML = `
          <div class="mail-check" title="Select">
            <span class="material-symbols-outlined">check_box_outline_blank</span>
          </div>
          <div class="star-wrapper" data-toggle="tooltip" data-placement="bottom" title="${star_stat}">
            <span class="star"><i class="${star_class} fa-star"></i></span>
          </div>
          <div class="sender">${sender}</div>
          <div class="subject">
            <span>${subjectText}</span>
            ${plainBody ? `<span class="subject-snippet"> - ${plainBody}</span>` : ""}
          </div>
          <div class="timestamp">
            <span id="time">${readable_date(email.timestamp)}</span>
            <ul class="btn-list">
              <li class="btn-item archive" id="archive" data-toggle="tooltip" data-placement="bottom" title="${archive_stat}">${archive_icon}</li>
              <li class="btn-item mark-read" data-toggle="tooltip" data-placement="bottom" title="${mark_read_stat}"><i class="fas ${mark_class}"></i></li>
              <li class="btn-item delete" data-toggle="tooltip" data-placement="bottom" title="${del_stat}"><i class="fas ${del_class}"></i></li>
              ${del_forever}
            </ul>
          </div>
        `;

        element.querySelector(".mail-check").addEventListener("click", (e) => {
          e.stopPropagation();
          const icon = element.querySelector(".mail-check .material-symbols-outlined");
          icon.textContent =
            icon.textContent === "check_box_outline_blank"
              ? "check_box"
              : "check_box_outline_blank";
        });

        element.addEventListener(
          "click",
          (e) => {
            fetch(`/emails/${email.id}`, {
              method: "PUT",
              body: JSON.stringify({ read: true }),
            });
            history.pushState(
              { email: email.id, element: element.innerHTML, mail: mailbox },
              "",
              `#${mailbox}/${email.id}`
            );
            veiw_email(email.id, element, mailbox);
            e.stopImmediatePropagation();
          },
          false
        );

        mark_read(email, element, mailbox);
        mark_archive(email, element, mailbox);
        mark_star(email, element, mailbox);
        mark_del(email, element, mailbox);

        if (mailbox === "trash") {
          element.querySelector(".del_forever").addEventListener("click", (e) => {
            fetch(`/emails/${email.id}`, { method: "DELETE" });
            custm_alert("Conversation deleted forever");
            hide_element(element);
            e.stopImmediatePropagation();
          });
        }

        listContainer.append(element);
      });

      $('[data-toggle="tooltip"]').tooltip();
    })
    .catch((error) => {
      console.log(error);
    });
}

function mark_archive(email, element, mailbox) {
  element.querySelector("#archive").addEventListener(
    "click",
    (e) => {
      if (mailbox !== "archive" && mailbox !== "trash") {
        fetch(`/emails/${email.id}`, {
          method: "PUT",
          body: JSON.stringify({ archived: true }),
        });
        custm_alert("Conversation archived");
      } else if (mailbox === "archive") {
        fetch(`/emails/${email.id}`, {
          method: "PUT",
          body: JSON.stringify({ archived: false }),
        });
        custm_alert("Conversation moved to Inbox");
      }
      $(element.querySelector("#archive")).tooltip("hide");
      if (mailbox !== "trash") {
        hide_element(element);
      }
      e.stopImmediatePropagation();
    },
    false
  );
}

function mark_read(email, element, mailbox) {
  element.querySelector(".mark-read").addEventListener(
    "click",
    (e) => {
      let read = element.querySelector(":scope .mark-read > i");
      if (read.classList.contains("fa-envelope-open")) {
        read.classList.remove("fa-envelope-open");
        read.classList.add("fa-envelope");
        $(element.querySelector(".mark-read"))
          .attr("data-original-title", "Mark as read")
          .tooltip("show");
        element.classList.add("unread");
        element.classList.remove("light");
        fetch(`/emails/${email.id}`, {
          method: "PUT",
          body: JSON.stringify({ read: false }),
        });
      } else {
        read.classList.remove("fa-envelope");
        read.classList.add("fa-envelope-open");
        $(element.querySelector(".mark-read"))
          .attr("data-original-title", "Mark as unread")
          .tooltip("show");
        element.classList.add("light");
        element.classList.remove("unread");
        fetch(`/emails/${email.id}`, {
          method: "PUT",
          body: JSON.stringify({ read: true }),
        });
      }
      e.stopImmediatePropagation();
      $('[data-toggle="tooltip"]').tooltip();
    },
    false
  );
}

function mark_star(email, element, mailbox) {
  element.querySelector(".star-wrapper").addEventListener("click", (e) => {
    let star = element.querySelector(".fa-star");
    if (star.classList.contains("fas")) {
      star.classList.remove("fas");
      star.classList.add("far");
      $(element.querySelector(".star-wrapper"))
        .attr("data-original-title", "Not starred")
        .tooltip("show");
      fetch(`/emails/${email.id}`, {
        method: "PUT",
        body: JSON.stringify({ starred: false }),
      });
      if (mailbox === "starred") {
        $(element.querySelector(".star-wrapper")).tooltip("hide");
        hide_element(element);
      }
    } else {
      star.classList.remove("far");
      star.classList.add("fas");
      $(element.querySelector(".star-wrapper"))
        .attr("data-original-title", "Starred")
        .tooltip("show");
      fetch(`/emails/${email.id}`, {
        method: "PUT",
        body: JSON.stringify({ starred: true }),
      });
    }
    e.stopImmediatePropagation();
    $('[data-toggle="tooltip"]').tooltip();
  });
}

function mark_del(email, element, mailbox) {
  element.querySelector(".delete").addEventListener("click", (e) => {
    if (mailbox !== "trash") {
      fetch(`/emails/${email.id}`, {
        method: "PUT",
        body: JSON.stringify({ deleted: true }),
      });
      $(element.querySelector(".delete")).tooltip("hide");
      custm_alert("Conversation moved to Trash");
    } else {
      fetch(`/emails/${email.id}`, {
        method: "PUT",
        body: JSON.stringify({ deleted: false }),
      });
      $(element.querySelector(".delete")).tooltip("hide");
      custm_alert("Conversation restored from Trash");
    }
    hide_element(element);
    e.stopImmediatePropagation();
  });
}

function veiw_email(email_id, element, mailbox) {
  document.querySelector("#emails-view").style.display = "none";

  fetch(`/emails/${email_id}`)
    .then((response) => response.json())
    .then((email) => {
      if (email.error) {
        custm_alert(email.error);
        load_mailbox(mailbox);
        return;
      }

      const checkEmail = document.querySelector("#check-email");
      checkEmail.style.display = "flex";

      let star_title = email.starred ? "Starred" : "Not starred";
      let star_class = email.starred ? "fas" : "far";
      let sender = email.username || email.sender;
      let sendto = email.recipients.slice(0);
      let subject =
        email.subject && email.subject.length > 0
          ? email.subject
          : "(no subject)";
      if (sendto.includes(sender)) {
        let index = sendto.indexOf(email.username);
        sendto[index] = "me";
      }
      let btn_list = element.querySelector(".btn-list").innerHTML;

      checkEmail.innerHTML = `
        <div class="action_bar">
          <span class="btn-item back-btn" id="back-to-list" title="Back">
            <span class="material-symbols-outlined">arrow_back</span>
          </span>
          <ul class="view-mail-btn-list">
            ${btn_list}
          </ul>
        </div>
        <div class="email-detail-container">
          <div class="sing-sub-row">
            <h4 class="sing-sub">${subject}</h4>
            <span class="inbox-pill">${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</span>
          </div>

          <div class="sing-detail">
            <div class="sing-detail-left">
              <span class="sing-icon rounded-circle text-white" style="background-color:${calculateColor(email.sender)}">
                ${sender.charAt(0).toUpperCase()}
              </span>
              <div>
                <div>
                  <strong>${sender}</strong>
                  <span class="detail-small d-none d-lg-inline">&lt;${email.sender}&gt;</span>
                </div>
                <div class="dropdown">
                  <a class="dropdown-toggle text-muted text-decoration-none detail-small" href="#" data-toggle="dropdown">
                    to ${sendto.join(", ")} <i class="fas fa-caret-down ml-1"></i>
                  </a>
                  <div class="dropdown-menu shadow border-0 p-3">
                    <table class="table table-borderless table-sm mb-0 detail-small">
                      <tbody>
                        <tr><td class="text-muted text-right">From:</td><td><strong>${email.username}</strong> &lt;${email.sender}&gt;</td></tr>
                        <tr><td class="text-muted text-right">To:</td><td>${email.recipients.join(", ")}</td></tr>
                        <tr><td class="text-muted text-right">Date:</td><td>${email.timestamp}</td></tr>
                        <tr><td class="text-muted text-right">Subject:</td><td>${subject}</td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <div class="sing-detail-right">
              <span class="detail-small">${email.timestamp}</span>
              <span class="btn-item st" data-toggle="tooltip" data-placement="bottom" title="${star_title}">
                <i class="${star_class} fa-star" style="${email.starred ? "color:#f4b400" : ""}"></i>
              </span>
              <span class="btn-item replybtn" data-toggle="tooltip" data-placement="bottom" title="Reply">
                <span class="material-symbols-outlined">reply</span>
              </span>
            </div>
          </div>

          <div class="sing-body">${email.body}</div>

          <div class="d-flex align-items-center mt-3" style="gap: 12px;">
            <button class="gmail-reply-btn replybtn" id="reply">
              <span class="material-symbols-outlined">reply</span> Reply
            </button>
            <button class="gmail-reply-btn" id="forward">
              <span class="material-symbols-outlined">forward</span> Forward
            </button>
          </div>
        </div>
      `;

      document.querySelector("#back-to-list").addEventListener("click", () => {
        history.pushState({ mailbox: mailbox }, "", `./#${mailbox}`);
        load_mailbox(mailbox);
      });

      let btn_items = document.querySelectorAll("#check-email .view-mail-btn-list .btn-item");
      btn_items.forEach((btn_item) => {
        btn_item.addEventListener("click", () => {
          if (btn_item.classList.contains("archive")) {
            $(element.querySelector("#archive")).click();
          } else if (btn_item.classList.contains("mark-read")) {
            $(element.querySelector(".mark-read")).click();
            $(element.querySelector(".mark-read")).tooltip("hide");
          } else if (btn_item.classList.contains("delete")) {
            $(element.querySelector(".delete")).click();
          } else if (btn_item.classList.contains("del_forever")) {
            $(element.querySelector(".del_forever")).click();
          }
          let url = window.location.hash;
          if (url.startsWith("#search")) {
            let [, q] = url.split("/");
            setTimeout(() => load_mailbox("search", q), 250);
          } else {
            setTimeout(() => load_mailbox(mailbox), 250);
          }
        });
      });

      document.querySelector(".st").addEventListener("click", () => {
        let star = document.querySelector(".st .fa-star");
        if (star.classList.contains("fas")) {
          star.classList.remove("fas");
          star.classList.add("far");
          star.style.color = "";
          fetch(`/emails/${email.id}`, {
            method: "PUT",
            body: JSON.stringify({ starred: false }),
          });
        } else {
          star.classList.remove("far");
          star.classList.add("fas");
          star.style.color = "#f4b400";
          fetch(`/emails/${email.id}`, {
            method: "PUT",
            body: JSON.stringify({ starred: true }),
          });
        }
      });

      document.querySelectorAll(".replybtn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          compose_email(email, "reply");
          e.stopImmediatePropagation();
        });
      });

      document.querySelector("#forward").addEventListener("click", (e) => {
        compose_email(email, "forward");
        e.stopImmediatePropagation();
      });

      $('[data-toggle="tooltip"]').tooltip();
    });
}

function custm_alert(val) {
  const toastHead = document.querySelector("#head");
  const toast = document.querySelector("#myToast");
  toast.classList.remove("hideToast");
  if (val.error) {
    toastHead.innerHTML = val.error;
  } else if (val.message) {
    load_mailbox(currentMailbox);
    toastHead.innerHTML = val.message;
  } else {
    toastHead.innerHTML = val;
  }
  $("#myToast").toast({ delay: 3500 });
  $("#myToast").toast("show");
  $("#myToast").on("hidden.bs.toast", function () {
    toast.classList.add("hideToast");
  });
}

function readable_date(mail_date) {
  let [mail_day, mail_year, mail_time] = mail_date.split("-");
  let d = new Date();
  if (mail_year === d.getFullYear().toString()) {
    if (mail_day.split(" ")[1] === d.getDate().toString()) {
      return mail_time;
    }
    return mail_day;
  } else {
    return `${mail_day}/${mail_year}`;
  }
}

function tog_menu() {
  if ($(window).width() <= 768) {
    $("#sidebar").removeClass("side_active");
    $(".overlay").removeClass("over_active");
  }
}

function hide_element(element) {
  $(element).addClass("fade");
  element.addEventListener("animationend", () => {
    $(element).remove();
  });
}

var colors = [
  "#1a73e8",
  "#ea4335",
  "#fbbc04",
  "#34a853",
  "#9334e6",
  "#e8710a",
  "#12b5cb",
  "#d93025",
];

function calculateColor(email) {
  var sum = 0;
  for (let index in email) {
    sum += email.charCodeAt(index);
  }
  return colors[sum % colors.length];
}

function toggleMessengerMode(enable) {
  messengerMode = enable;
  const header = document.querySelector(".gmail-header");
  const workspace = document.querySelector(".gmail-workspace");
  const waView = document.querySelector("#whatsapp-view");
  const popupOverlay = document.querySelector("#wa-popup-overlay");

  if (enable) {
    header.classList.remove("anim-gmail-expand");
    workspace.classList.remove("anim-gmail-expand");
    header.classList.add("anim-gmail-compress");
    workspace.classList.add("anim-gmail-compress");
    setTimeout(() => {
      header.style.display = "none";
      workspace.style.display = "none";
      header.classList.remove("anim-gmail-compress");
      workspace.classList.remove("anim-gmail-compress");
      waView.classList.remove("anim-mailchat-exit");
      waView.style.display = "flex";
      renderWhatsAppView("");
      document.querySelector("#wa-left-pane")?.classList.add("anim-mailchat-left");
      document.querySelector("#wa-right-pane")?.classList.add("anim-mailchat-right");
    }, 240);
  } else {
    waView.classList.add("anim-mailchat-exit");
    setTimeout(() => {
      waView.style.display = "none";
      waView.classList.remove("anim-mailchat-exit");
      popupOverlay.style.display = "none";
      header.style.display = "flex";
      workspace.style.display = "flex";
      header.classList.add("anim-gmail-expand");
      workspace.classList.add("anim-gmail-expand");
    }, 220);
  }
}

let waActiveContact = null;
let waSelectedMsgId = null;
let waChatFilter = "all";
let waSentEmails = [];
let waConversations = [];

function buildWhatsAppConversations() {
  const map = new Map();
  const seenIds = new Set();
  const nameToEmail = {};
  const myName = `${user_firstn || ""} ${user_lastn || ""}`.trim().toLowerCase();
  const combined = [...cachedEmails, ...waSentEmails];

  combined.forEach((em) => {
    if (em.sender && em.sender !== user_email && em.username) {
      nameToEmail[em.username.trim().toLowerCase()] = em.sender;
    }
  });

  combined.forEach((em) => {
    if (seenIds.has(em.id)) return;
    seenIds.add(em.id);

    const isSentByMe = em.sender === user_email;
    let contactEmail = em.sender;
    let contactName = em.username || em.sender;

    if (isSentByMe) {
      const other = (em.recipients || []).find(
        (r) => r !== user_email && r.trim().toLowerCase() !== myName
      );
      const rawOther = other || user_email;
      contactEmail = nameToEmail[rawOther.trim().toLowerCase()] || rawOther;
      contactName = rawOther;
    }

    const key = contactEmail.trim().toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        contactEmail,
        contactName,
        messages: [],
        unreadCount: 0,
        hasStarred: false,
      });
    }

    const group = map.get(key);
    if (!isSentByMe && em.username) {
      group.contactName = em.username;
    }
    group.messages.push(Object.assign({}, em, { isSentByMe }));
    if (!em.read && !isSentByMe) group.unreadCount += 1;
    if (em.starred) group.hasStarred = true;
  });

  const list = Array.from(map.values()).map((conv) => {
    conv.messages.sort((a, b) => a.id - b.id);
    conv.latest = conv.messages[conv.messages.length - 1];
    return conv;
  });

  list.sort((a, b) => (b.latest?.id || 0) - (a.latest?.id || 0));
  waConversations = list;
}

function renderWhatsAppView(filterText = "") {
  const waView = document.querySelector("#whatsapp-view");
  const myInitial = (user_firstn || user_email).charAt(0).toUpperCase();

  waView.innerHTML = `
    <div class="wa-top-strip"></div>
    <div class="wa-shell">
      <aside class="wa-left-pane ${waActiveContact ? "mobile-hidden" : ""}" id="wa-left-pane">
        <div class="wa-pane-header">
          <div class="wa-header-left">
            <span class="wa-avatar" style="width:40px;height:40px;font-size:15px;background:${calculateColor(user_email)}">${myInitial}</span>
            <strong style="font-size:15px;">MailChat</strong>
          </div>
          <div style="display:flex;align-items:center;gap:4px;">
            <button type="button" class="wa-icon-btn" id="wa-back-to-gmail" title="Expand back to Gmail UI">
              <span class="material-symbols-outlined">open_in_full</span>
            </button>
            <button type="button" class="wa-icon-btn" title="More">
              <span class="material-symbols-outlined">more_vert</span>
            </button>
          </div>
        </div>
        <div class="wa-search-wrap">
          <div class="wa-search-box">
            <span class="material-symbols-outlined" style="font-size:18px;color:#444746;">search</span>
            <input type="text" id="wa-search-inp" value="${filterText.replace(/"/g, "&quot;")}" placeholder="Search mail chats">
          </div>
          <div class="wa-chips">
            <button type="button" class="wa-chip ${waChatFilter === "all" ? "active" : ""}" data-filter="all">All</button>
            <button type="button" class="wa-chip ${waChatFilter === "unread" ? "active" : ""}" data-filter="unread">Unread</button>
            <button type="button" class="wa-chip ${waChatFilter === "starred" ? "active" : ""}" data-filter="starred">Starred</button>
          </div>
        </div>
        <div class="wa-chat-list" id="wa-chat-list"></div>
      </aside>
      <section class="wa-right-pane ${!waActiveContact ? "mobile-hidden" : ""}" id="wa-right-pane"></section>
      <aside class="wa-detail-pane" id="wa-detail-pane" style="display:none;"></aside>
    </div>
  `;

  document.querySelector("#wa-back-to-gmail").addEventListener("click", () => {
    waActiveContact = null;
    toggleMessengerMode(false);
  });

  document.querySelectorAll(".wa-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      waChatFilter = chip.dataset.filter;
      document.querySelectorAll(".wa-chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      renderWhatsAppList(document.querySelector("#wa-search-inp")?.value || "");
    });
  });

  document.querySelector("#wa-search-inp").addEventListener("input", (e) => {
    renderWhatsAppList(e.target.value);
  });

  buildWhatsAppConversations();
  renderWhatsAppList(filterText);
  renderWhatsAppRightPane();

  fetch("/emails/sent")
    .then((r) => r.json())
    .then((sent) => {
      if (Array.isArray(sent)) {
        waSentEmails = sent;
        buildWhatsAppConversations();
        renderWhatsAppList(document.querySelector("#wa-search-inp")?.value || "");
        renderWhatsAppRightPane();
      }
    });
}

function renderWhatsAppList(filterText = "") {
  const listEl = document.querySelector("#wa-chat-list");
  if (!listEl) return;
  const q = filterText.trim().toLowerCase();
  const filtered = waConversations.filter((conv) => {
    if (waChatFilter === "unread" && conv.unreadCount === 0) return false;
    if (waChatFilter === "starred" && !conv.hasStarred) return false;
    if (!q) return true;
    return (
      conv.contactName.toLowerCase().includes(q) ||
      conv.contactEmail.toLowerCase().includes(q) ||
      conv.messages.some((m) => (m.subject || "").toLowerCase().includes(q))
    );
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="text-center text-muted py-5">No chats found.</div>`;
    return;
  }

  listEl.innerHTML = "";
  filtered.forEach((conv) => {
    const latest = conv.latest;
    const subj = latest?.subject && latest.subject.length > 0 ? latest.subject : "(no subject)";
    const preview = latest?.isSentByMe ? `You: ${subj}` : subj;
    const row = document.createElement("div");
    row.className = `wa-chat-row ${waActiveContact === conv.contactEmail ? "selected" : ""}`;
    row.innerHTML = `
      <span class="wa-avatar" style="background:${calculateColor(conv.contactEmail)}">${conv.contactName.charAt(0).toUpperCase()}</span>
      <div class="wa-chat-meta">
        <div class="wa-chat-top">
          <span class="wa-chat-name">${conv.contactName}</span>
          <span class="wa-chat-time ${conv.unreadCount > 0 ? "unread" : ""}">${readable_date(latest?.timestamp || "")}</span>
        </div>
        <div class="wa-chat-bottom">
          <span class="wa-chat-subject" style="color:${conv.unreadCount > 0 ? "#1f1f1f" : "#5f6368"};font-weight:${conv.unreadCount > 0 ? "500" : "400"}">
            ${latest?.isSentByMe || conv.unreadCount === 0 ? `<span style="color:#0b57d0;margin-right:3px;">✓✓</span>` : ""}${preview}
          </span>
          ${conv.unreadCount > 0 ? `<span class="wa-unread-dot">${conv.unreadCount}</span>` : ""}
        </div>
      </div>
    `;
    row.addEventListener("click", () => openWhatsAppChat(conv));
    listEl.appendChild(row);
  });
}

function openWhatsAppChat(conv) {
  waActiveContact = conv.contactEmail;
  waSelectedMsgId = null;
  conv.messages.forEach((m) => {
    if (!m.read && !m.isSentByMe) {
      m.read = true;
      const cached = cachedEmails.find((c) => c.id === m.id);
      if (cached) cached.read = true;
      fetch(`/emails/${m.id}`, {
        method: "PUT",
        body: JSON.stringify({ read: true }),
      });
    }
  });
  buildWhatsAppConversations();
  document.querySelector("#wa-left-pane")?.classList.add("mobile-hidden");
  document.querySelector("#wa-right-pane")?.classList.remove("mobile-hidden");
  renderWhatsAppList(document.querySelector("#wa-search-inp")?.value || "");
  renderWhatsAppRightPane();
}

function renderWhatsAppRightPane() {
  const rightPane = document.querySelector("#wa-right-pane");
  if (!rightPane) return;

  const conv = waConversations.find((c) => c.contactEmail === waActiveContact);
  if (!conv) {
    rightPane.innerHTML = `
      <div class="wa-empty-right">
        <div style="width:76px;height:76px;border-radius:50%;background:#c2e7ff;color:#001d35;display:flex;align-items:center;justify-content:center;margin-bottom:20px;">
          <span class="material-symbols-outlined" style="font-size:38px;">chat</span>
        </div>
        <h2 style="font-size:28px;font-weight:300;color:#1f1f1f;margin:0;">MailChat</h2>
        <p style="font-size:14px;color:#5f6368;max-width:420px;margin-top:10px;">
          Read and reply to your emails in a fast, conversational layout. Click any account on the left to view all messages and replies.
        </p>
      </div>
    `;
    return;
  }

  const bubblesHtml = conv.messages
    .map((msg) => {
      const subj = msg.subject && msg.subject.length > 0 ? msg.subject : "(no subject)";
      const isSelected = waSelectedMsgId === msg.id;
      const bubbleClass = msg.isSentByMe ? "wa-bubble-out" : "wa-bubble-in";
      const wrapOpen = msg.isSentByMe ? `<div class="wa-bubble-out-wrap">` : `<div style="display:flex;justify-content:flex-start;">`;

      return `
        ${wrapOpen}
          <div class="${bubbleClass} wa-msg-bubble ${isSelected ? "active-bubble" : ""}" data-msg-id="${msg.id}" style="cursor:pointer;">
            <div style="font-size:14px;font-weight:500;">${subj}</div>
            <div style="margin-top:4px;font-size:11px;opacity:0.75;display:flex;justify-content:flex-end;gap:4px;">
              <span>${readable_date(msg.timestamp)}</span>
              ${msg.isSentByMe ? `<span style="color:#0b57d0;">✓✓</span>` : ""}
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  const latest = conv.latest;
  rightPane.innerHTML = `
    <div class="wa-pane-header">
      <div class="wa-header-left">
        <button type="button" class="wa-icon-btn d-md-none" id="wa-mobile-back" title="Back">
          <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <span class="wa-avatar" style="width:40px;height:40px;font-size:16px;background:${calculateColor(conv.contactEmail)}">${conv.contactName.charAt(0).toUpperCase()}</span>
        <div style="min-width:0;">
          <div style="font-weight:500;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${conv.contactName}</div>
          <div style="font-size:12px;color:#5f6368;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${conv.contactEmail} • ${conv.messages.length} ${conv.messages.length === 1 ? "message" : "messages"}</div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:4px;">
        <button type="button" class="wa-icon-btn" id="wa-chat-star" title="Star latest">
          <i class="${conv.hasStarred ? "fas" : "far"} fa-star" style="${conv.hasStarred ? "color:#f4b400" : ""}"></i>
        </button>
        <button type="button" class="wa-icon-btn" id="wa-chat-archive" title="Archive latest">
          <span class="material-symbols-outlined">archive</span>
        </button>
        <button type="button" class="wa-icon-btn" id="wa-chat-delete" title="Delete latest">
          <span class="material-symbols-outlined">delete</span>
        </button>
        <button type="button" class="wa-icon-btn" id="wa-chat-expand" title="Expand back to Gmail UI">
          <span class="material-symbols-outlined">open_in_full</span>
        </button>
      </div>
    </div>
    <div class="wa-wallpaper" id="wa-messages-area">
      ${bubblesHtml}
    </div>
    <form class="wa-composer-bar" id="wa-popup-reply-form">
      <input type="text" id="wa-reply-input" placeholder="Type a reply to ${conv.contactName}">
      <button type="submit" class="wa-send-circle" title="Send reply">
        <span class="material-symbols-outlined" style="font-size:18px;">send</span>
      </button>
    </form>
  `;

  document.querySelectorAll(".wa-msg-bubble").forEach((el) => {
    el.addEventListener("click", () => {
      const id = Number(el.dataset.msgId);
      waSelectedMsgId = waSelectedMsgId === id ? null : id;
      renderWhatsAppRightPane();
    });
  });

  renderWhatsAppDetailPane(conv);

  document.querySelector("#wa-mobile-back")?.addEventListener("click", () => {
    waActiveContact = null;
    document.querySelector("#wa-left-pane")?.classList.remove("mobile-hidden");
    document.querySelector("#wa-right-pane")?.classList.add("mobile-hidden");
  });

  document.querySelector("#wa-chat-expand").addEventListener("click", () => {
    waActiveContact = null;
    toggleMessengerMode(false);
  });

  document.querySelector("#wa-chat-star").addEventListener("click", () => {
    if (!latest) return;
    latest.starred = !latest.starred;
    fetch(`/emails/${latest.id}`, {
      method: "PUT",
      body: JSON.stringify({ starred: latest.starred }),
    });
    buildWhatsAppConversations();
    renderWhatsAppRightPane();
  });

  document.querySelector("#wa-chat-archive").addEventListener("click", () => {
    if (!latest) return;
    fetch(`/emails/${latest.id}`, {
      method: "PUT",
      body: JSON.stringify({ archived: true }),
    });
    cachedEmails = cachedEmails.filter((item) => item.id !== latest.id);
    waActiveContact = null;
    buildWhatsAppConversations();
    renderWhatsAppList(document.querySelector("#wa-search-inp")?.value || "");
    renderWhatsAppRightPane();
    custm_alert("Conversation archived");
  });

  document.querySelector("#wa-chat-delete").addEventListener("click", () => {
    if (!latest) return;
    fetch(`/emails/${latest.id}`, {
      method: "PUT",
      body: JSON.stringify({ deleted: true }),
    });
    cachedEmails = cachedEmails.filter((item) => item.id !== latest.id);
    waSentEmails = waSentEmails.filter((item) => item.id !== latest.id);
    waActiveContact = null;
    buildWhatsAppConversations();
    renderWhatsAppList(document.querySelector("#wa-search-inp")?.value || "");
    renderWhatsAppRightPane();
    custm_alert("Conversation moved to Trash");
  });

  document.querySelector("#wa-popup-reply-form").onsubmit = (e) => {
    e.preventDefault();
    const msg = document.querySelector("#wa-reply-input").value.trim();
    if (!msg) return;
    const baseSubj = latest?.subject || "";
    const replySubj = baseSubj.startsWith("Re:") ? baseSubj : `Re: ${baseSubj}`;
    fetch("/emails", {
      method: "POST",
      body: JSON.stringify({
        recipients: conv.contactEmail,
        subject: replySubj,
        body: `<p>${msg}</p>`,
      }),
    })
      .then((r) => r.json())
      .then((res) => {
        custm_alert(res.error ? res.error : `Reply sent to ${conv.contactName}`);
        return fetch("/emails/sent").then((r) => r.json());
      })
      .then((sent) => {
        if (Array.isArray(sent)) {
          waSentEmails = sent;
          buildWhatsAppConversations();
          renderWhatsAppList(document.querySelector("#wa-search-inp")?.value || "");
          renderWhatsAppRightPane();
        }
      });
  };
}

function renderWhatsAppDetailPane(conv) {
  const detailPane = document.querySelector("#wa-detail-pane");
  if (!detailPane) return;

  const msg = conv?.messages.find((m) => m.id === waSelectedMsgId);
  if (!msg) {
    detailPane.style.display = "none";
    detailPane.innerHTML = "";
    return;
  }

  detailPane.style.display = "flex";
  detailPane.classList.add("anim-mailchat-right");
  const senderName = msg.username || msg.sender;
  const subj = msg.subject && msg.subject.length > 0 ? msg.subject : "(no subject)";

  detailPane.innerHTML = `
    <div class="wa-pane-header">
      <strong style="font-size:14px;">Email Details</strong>
      <div style="display:flex;align-items:center;gap:4px;">
        <button type="button" class="wa-icon-btn" id="wa-det-star" title="Star">
          <i class="${msg.starred ? "fas" : "far"} fa-star" style="${msg.starred ? "color:#f4b400" : ""}"></i>
        </button>
        <button type="button" class="wa-icon-btn" id="wa-det-archive" title="Archive">
          <span class="material-symbols-outlined">archive</span>
        </button>
        <button type="button" class="wa-icon-btn" id="wa-det-delete" title="Delete">
          <span class="material-symbols-outlined">delete</span>
        </button>
        <button type="button" class="wa-icon-btn" id="wa-det-close" title="Close details">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
    </div>
    <div class="wa-detail-body">
      <h5 style="font-size:18px;font-weight:500;color:#1f1f1f;margin-bottom:16px;">${subj}</h5>
      <div style="display:flex;align-items:center;gap:12px;padding-bottom:14px;margin-bottom:14px;border-bottom:1px solid #eceff1;">
        <span class="wa-avatar" style="width:40px;height:40px;font-size:16px;background:${calculateColor(msg.sender)}">${senderName.charAt(0).toUpperCase()}</span>
        <div style="min-width:0;flex:1;">
          <div style="font-weight:500;font-size:14px;color:#1f1f1f;">${senderName}</div>
          <div style="font-size:12px;color:#5f6368;">From: ${msg.sender}</div>
          <div style="font-size:12px;color:#5f6368;">To: ${(msg.recipients || []).join(", ")}</div>
        </div>
      </div>
      <div style="font-size:12px;color:#5f6368;margin-bottom:14px;">${msg.timestamp}</div>
      <div style="font-size:14px;line-height:1.6;color:#1f1f1f;">${msg.body}</div>
    </div>
  `;

  document.querySelector("#wa-det-close").onclick = () => {
    waSelectedMsgId = null;
    renderWhatsAppRightPane();
  };

  document.querySelector("#wa-det-star").onclick = () => {
    msg.starred = !msg.starred;
    fetch(`/emails/${msg.id}`, {
      method: "PUT",
      body: JSON.stringify({ starred: msg.starred }),
    });
    buildWhatsAppConversations();
    renderWhatsAppRightPane();
  };

  document.querySelector("#wa-det-archive").onclick = () => {
    fetch(`/emails/${msg.id}`, {
      method: "PUT",
      body: JSON.stringify({ archived: true }),
    });
    cachedEmails = cachedEmails.filter((item) => item.id !== msg.id);
    waSelectedMsgId = null;
    buildWhatsAppConversations();
    renderWhatsAppList(document.querySelector("#wa-search-inp")?.value || "");
    renderWhatsAppRightPane();
    custm_alert("Conversation archived");
  };

  document.querySelector("#wa-det-delete").onclick = () => {
    fetch(`/emails/${msg.id}`, {
      method: "PUT",
      body: JSON.stringify({ deleted: true }),
    });
    cachedEmails = cachedEmails.filter((item) => item.id !== msg.id);
    waSentEmails = waSentEmails.filter((item) => item.id !== msg.id);
    waSelectedMsgId = null;
    buildWhatsAppConversations();
    renderWhatsAppList(document.querySelector("#wa-search-inp")?.value || "");
    renderWhatsAppRightPane();
    custm_alert("Conversation moved to Trash");
  };
}
