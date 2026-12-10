/* ==========================================================================
   Hive Help — Mobile App Dashboard Controller
   Handles drawer, bottom tab nav, toasts, notes, Q&A, checklists & bookmarks
   ========================================================================== */

(function () {
  let state = null;
  let activeTab = "home";
  let showBookmarkedEventsOnly = false;
  let currentModalNote = null;
  let toastTimer = null;

  const { loadAppState, saveAppState, getCurrentUser, clearCurrentUser, getTodayISO, escapeHTML } =
    window.HiveData;

  /* ------------------------------------------------------------------------
     App Toast & Icon Helpers
     ------------------------------------------------------------------------ */
  function showToast(message) {
    const toast = document.getElementById("app-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 2200);
  }

  function bookmarkIconSVG(isBookmarked) {
    const fill = isBookmarked ? "currentColor" : "none";
    return `
      <svg width="17" height="17" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path>
      </svg>
    `;
  }

  function flagIconSVG(isFlagged) {
    const fill = isFlagged ? "currentColor" : "none";
    return `
      <svg width="17" height="17" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path>
        <line x1="4" y1="22" x2="4" y2="15"></line>
      </svg>
    `;
  }

  function isBookmarked(id) {
    return Array.isArray(state.bookmarks) && state.bookmarks.includes(id);
  }

  function toggleBookmark(id) {
    if (!Array.isArray(state.bookmarks)) {
      state.bookmarks = [];
    }
    if (state.bookmarks.includes(id)) {
      state.bookmarks = state.bookmarks.filter(function (item) {
        return item !== id;
      });
      showToast("Removed from bookmarks");
    } else {
      state.bookmarks.push(id);
      showToast("Saved to bookmarks");
    }
    saveAppState(state);
    renderAll();
  }

  /* ------------------------------------------------------------------------
     Header, App Drawer & Popovers
     ------------------------------------------------------------------------ */
  function renderStudentProfile() {
    const user = getCurrentUser();
    const initial = (user.name || "H").trim().charAt(0).toUpperCase();

    const avatarBtn = document.getElementById("profile-btn");
    if (avatarBtn) {
      avatarBtn.textContent = initial;
    }

    const sidebarInfo = document.getElementById("sidebar-student-info");
    if (sidebarInfo) {
      sidebarInfo.innerHTML = `
        <strong>${escapeHTML(user.name)}</strong>
        <div>${escapeHTML(user.nNumber)} · ${escapeHTML(user.campus)}</div>
        <div>${escapeHTML(user.program)} (${escapeHTML(user.semester)})</div>
      `;
    }

    const profileSummary = document.getElementById("profile-summary");
    if (profileSummary) {
      profileSummary.innerHTML = `
        <div><strong>${escapeHTML(user.name)}</strong></div>
        <div>Email: ${escapeHTML(user.email)}</div>
        <div>Student ID: ${escapeHTML(user.nNumber)}</div>
        <div>Campus: ${escapeHTML(user.campus)}</div>
        <div>Program: ${escapeHTML(user.program)}</div>
        <div>Semester: ${escapeHTML(user.semester)}</div>
      `;
    }
  }

  function renderNotifications() {
    const list = document.getElementById("notifications-list");
    if (!list) return;

    list.innerHTML = (state.notifications || [])
      .map(function (note) {
        return `
          <li class="popover__item">
            ${note.questionId?`<button class="btn btn--ghost notification-link" data-notification-question="${escapeHTML(note.questionId)}">${escapeHTML(note.text)}</button>`:escapeHTML(note.text)}
            <span class="popover__meta">${escapeHTML(note.time)}</span>
          </li>
        `;
      })
      .join("");
  }

  function setDrawerOpen(isOpen) {
    const drawer = document.getElementById("app-drawer");
    const backdrop = document.getElementById("drawer-backdrop");
    const menuToggle = document.getElementById("menu-toggle");
    if (!drawer || !backdrop) return;

    drawer.hidden = !isOpen;
    backdrop.hidden = !isOpen;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      document.getElementById("close-drawer-btn").focus();
    }
  }

  function setupTopbarControls() {
    const menuToggle = document.getElementById("menu-toggle");
    const closeDrawerBtn = document.getElementById("close-drawer-btn");
    const drawerBackdrop = document.getElementById("drawer-backdrop");
    const notifBtn = document.getElementById("notifications-btn");
    const notifPopover = document.getElementById("notifications-popover");
    const profileBtn = document.getElementById("profile-btn");
    const profilePopover = document.getElementById("profile-popover");

    function closePopovers() {
      notifPopover.hidden = true;
      notifBtn.setAttribute("aria-expanded", "false");
      profilePopover.hidden = true;
      profileBtn.setAttribute("aria-expanded", "false");
    }

    menuToggle.addEventListener("click", function () {
      closePopovers();
      const drawer = document.getElementById("app-drawer");
      setDrawerOpen(drawer.hidden);
    });

    closeDrawerBtn.addEventListener("click", function () {
      setDrawerOpen(false);
    });

    drawerBackdrop.addEventListener("click", function () {
      setDrawerOpen(false);
    });

    notifBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      const willOpen = notifPopover.hidden;
      closePopovers();
      notifPopover.hidden = !willOpen;
      notifBtn.setAttribute("aria-expanded", String(willOpen));
    });

    profileBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      const willOpen = profilePopover.hidden;
      closePopovers();
      profilePopover.hidden = !willOpen;
      profileBtn.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", function (event) {
      if (!notifPopover.contains(event.target) && !profilePopover.contains(event.target)) {
        closePopovers();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closePopovers();
        setDrawerOpen(false);
        closeNoteModal();
      }
    });

    [document.getElementById("logout-link"), document.getElementById("sidebar-logout")].forEach(function (el) {
      if (el) {
        el.addEventListener("click", function () {
          clearCurrentUser();
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     Bottom Navigation Tabs & Drawer Sync
     ------------------------------------------------------------------------ */
  function switchTab(tabName) {
    activeTab = tabName;

    const tabs = document.querySelectorAll(".bottom-nav__btn");
    tabs.forEach(function (btn) {
      const selected = btn.dataset.tab === tabName;
      btn.setAttribute("aria-selected", String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });

    const panels = document.querySelectorAll(".tab-panel");
    panels.forEach(function (panel) {
      panel.hidden = panel.id !== `panel-${tabName}`;
    });

    const drawerLinks = document.querySelectorAll(".drawer__link");
    drawerLinks.forEach(function (link) {
      if (link.dataset.navTab === tabName) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    const mainScroll = document.getElementById("dashboard-main");
    if (mainScroll) {
      mainScroll.scrollTop = 0;
    }

    setDrawerOpen(false);
    if(tabName === "home") updateDashboardArrows();
    document.title = "Hive Help · " + ({home:"Dashboard",reminders:"Reminders",calendar:"Calendar",notes:"Class notes",questions:"Questions & answers",communities:"Course spaces",assignments:"Assignments",events:"Study events"}[tabName] || "Home");
  }

  function setupTabs() {
    const tabButtons = Array.from(document.querySelectorAll(".bottom-nav__btn"));

    tabButtons.forEach(function (btn, index) {
      btn.addEventListener("click", function () {
        switchTab(btn.dataset.tab);
      });

      btn.addEventListener("keydown", function (event) {
        let nextIndex = null;
        if (event.key === "ArrowRight") {
          nextIndex = (index + 1) % tabButtons.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
        }
        if (nextIndex !== null) {
          event.preventDefault();
          const target = tabButtons[nextIndex];
          switchTab(target.dataset.tab);
          target.focus();
        }
      });
    });

    document.querySelectorAll(".drawer__link").forEach(function (link) {
      link.addEventListener("click", function () {
        switchTab(link.dataset.navTab);
      });
    });

    document.querySelectorAll("[data-jump-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.dataset.jumpTab);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Home Tab
     ------------------------------------------------------------------------ */
  function renderHome() {
    const user = getCurrentUser();
    document.getElementById("home-greeting").textContent = `Welcome, ${user.name.split(" ")[0]}.`;
    document.getElementById("signed-in-label").textContent = user.name + " · " + user.campus;
    const noteCard=n=>`<article class="item-card home-card"><div class="item-card__top"><span class="pill">Notes</span><button class="icon-btn icon-btn--light" data-bookmark-id="${escapeHTML(n.id)}" aria-label="Toggle bookmark" aria-pressed="${isBookmarked(n.id)}">${bookmarkIconSVG(isBookmarked(n.id))}</button></div><div class="card-tags"><span class="hex-badge hex-badge--sm">${escapeHTML(n.fileType.slice(0,3).toUpperCase())}</span><span class="pill">${escapeHTML(n.course)}</span><span class="pill pill--yellow">${escapeHTML(n.semester)}</span></div><h3>${escapeHTML(n.title)}</h3><p>${escapeHTML(n.preview)}</p><button class="btn btn--secondary" data-view-note="${escapeHTML(n.id)}">View note →</button></article>`;
    const questionCard=q=>`<article class="item-card home-card"><div class="item-card__top"><span class="pill">${q.answered?"Answered":"Question"}</span><button class="icon-btn icon-btn--light" data-bookmark-id="${escapeHTML(q.id)}" aria-label="Toggle bookmark" aria-pressed="${isBookmarked(q.id)}">${bookmarkIconSVG(isBookmarked(q.id))}</button></div><div class="card-tags"><span class="pill">${escapeHTML(q.course)}</span></div><h3>Q: ${escapeHTML(q.title)}</h3><p>${escapeHTML(q.details)}</p><button class="btn btn--secondary" data-open-question="${escapeHTML(q.id)}">View question →</button></article>`;
    const taskCard=(a,kind,label,tab)=>`<article class="item-card home-card"><div class="item-card__top"><span class="pill pill--yellow">${label}</span><button type="button" class="icon-btn icon-btn--light" data-flag-kind="${kind}" data-flag-id="${escapeHTML(a.id)}" aria-pressed="true" aria-label="Remove priority flag">${flagIconSVG(true)}</button></div><div class="card-tags"><span class="pill">${a.completed?"Complete":"Flagged"}</span>${a.dueDate?`<span class="pill">${escapeHTML(a.dueDate)}</span>`:""}</div><h3>${escapeHTML(a.title)}</h3><p>${escapeHTML(a.details)}</p><button type="button" class="btn btn--secondary" data-dashboard-tab="${tab}" data-dashboard-task="${escapeHTML(a.id)}">View ${label.toLowerCase()} →</button></article>`;
    const notificationCard=n=>`<article class="item-card home-card"><div class="item-card__top"><span class="pill pill--yellow">Notification</span></div><div class="card-tags"><span class="pill">${escapeHTML(n.time||"Update")}</span></div><h3>${escapeHTML(n.text)}</h3><p>${n.questionId?"Open the conversation to see more.":"An update from your study space."}</p><button class="btn btn--secondary" ${n.questionId?`data-open-question="${escapeHTML(n.questionId)}"`:"data-dashboard-notifications"}>${n.questionId?"View question":"View notifications"} →</button></article>`;
    const cards=[...state.notes.filter(n=>isBookmarked(n.id)).map(n=>({kind:"notes",html:noteCard(n)})),...state.questions.filter(q=>isBookmarked(q.id)).map(q=>({kind:"questions",html:questionCard(q)})),...state.assignments.filter(a=>a.bookmarked).map(a=>({kind:"assignments",html:taskCard(a,"assignment","Assignment","assignments")})),...(state.reminders||[]).filter(a=>a.bookmarked).map(a=>({kind:"reminders",html:taskCard(a,"reminder","Reminder","reminders")})),...(state.events||[]).filter(a=>a.bookmarked).map(a=>({kind:"events",html:taskCard(a,"event","Study event","events")})),...(state.notifications||[]).map(n=>({kind:"notifications",html:notificationCard(n)}))];
    const filter=document.getElementById("dashboard-filter").value;
    const shown=cards.filter(c=>filter==="all"||c.kind===filter);
    const el=document.getElementById("home-summary-grid"),x=el.scrollLeft;
    el.innerHTML=shown.map(c=>c.html).join("")||'<p class="empty-state dashboard-empty">Nothing here yet. Save a resource or flag an item to add it to your dashboard.</p>';el.scrollLeft=x;
    document.getElementById("dashboard-count").textContent=`${shown.length} ${shown.length===1?"item":"items"}`;updateDashboardArrows();
  }
  function updateDashboardArrows(){const row=document.getElementById("home-summary-grid");document.getElementById("dashboard-prev").disabled=row.scrollLeft<=2;document.getElementById("dashboard-next").disabled=row.scrollLeft+row.clientWidth>=row.scrollWidth-2;}
  function setupDashboardRow(){const row=document.getElementById("home-summary-grid");document.getElementById("dashboard-filter").addEventListener("change",()=>{row.scrollLeft=0;renderHome();});row.addEventListener("scroll",updateDashboardArrows,{passive:true});window.addEventListener("resize",updateDashboardArrows);document.getElementById("dashboard-prev").addEventListener("click",()=>row.scrollBy({left:-Math.max(240,row.clientWidth*.75),behavior:"smooth"}));document.getElementById("dashboard-next").addEventListener("click",()=>row.scrollBy({left:Math.max(240,row.clientWidth*.75),behavior:"smooth"}));}
  function allCourses(){return [...new Set([...state.notes.map(n=>n.course),...state.questions.map(q=>q.course),...(state.customSpaces||[])])].sort();}
  function renderSpaces(){
    const custom=state.customSpaces||[];
    const card=(course,kind)=>`<article class="item-card space-card"><span class="pill pill--yellow">${kind}</span><h3>${escapeHTML(course)}</h3><p>${state.notes.filter(n=>n.course===course).length} notes · ${state.questions.filter(q=>q.course===course).length} questions</p><div class="space-actions"><button class="btn btn--secondary" data-space-notes="${escapeHTML(course)}">Notes</button><button class="btn btn--primary" data-space-questions="${escapeHTML(course)}">Questions</button></div></article>`;
    document.getElementById("course-spaces").innerHTML=allCourses().filter(c=>!custom.includes(c)).map(c=>card(c,"Course")).join("");
    document.getElementById("custom-spaces").innerHTML=custom.map(c=>card(c,"Custom")).join("")||'<p class="form-hint">No custom spaces yet.</p>';
    const filter=document.getElementById("question-filter-course"),old=filter.value;
    filter.innerHTML='<option value="">All spaces</option>'+allCourses().map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");filter.value=old;
  }
  function setupSpaces(){
    document.getElementById("create-space-form").addEventListener("submit",e=>{e.preventDefault();const field=document.getElementById("space-name"),name=field.value.trim().toUpperCase();if(!name)return;if(allCourses().includes(name)){showToast("This space already exists");return;}state.customSpaces=[...(state.customSpaces||[]),name];saveAppState(state);field.value="";populateNoteDropdowns();renderAll();showToast("Space created locally");});
    ["question-filter-course","question-filter-status"].forEach(id=>document.getElementById(id).addEventListener("change",renderQuestions));
    const guide=document.getElementById("welcome-guide"),key="hiveGuide_"+getCurrentUser().email;
    const close=()=>{localStorage.setItem(key,"1");guide.close();};
    document.getElementById("notifications-list").addEventListener("click",e=>{const b=e.target.closest("[data-notification-question]");if(!b)return;document.getElementById("notifications-popover").hidden=true;document.getElementById("notifications-btn").setAttribute("aria-expanded","false");document.getElementById("question-filter-course").value="";document.getElementById("question-filter-status").value="";renderQuestions();switchTab("questions");document.getElementById("question-"+b.dataset.notificationQuestion)?.scrollIntoView({block:"start"});});
    document.getElementById("finish-guide").addEventListener("click",close);guide.addEventListener("cancel",()=>localStorage.setItem(key,"1"));
    document.getElementById("reopen-guide").addEventListener("click",()=>guide.showModal());
    if(!localStorage.getItem(key))guide.showModal();
  }

  /* ------------------------------------------------------------------------
     Notes Tab
     ------------------------------------------------------------------------ */
  function populateNoteDropdowns() {
    const programGroupsHTML = window.HiveData.buildProgramOptgroupsHTML(state.programGroups);
    const semesterOptions = (state.semesters || []).map(function (s) {
      return `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`;
    });

    const uniqueCourses = allCourses();

    const filterCourse = document.getElementById("filter-course");
    const filterProgram = document.getElementById("filter-program");
    const filterSemester = document.getElementById("filter-semester");
    const uploadProgram = document.getElementById("note-program");
    const uploadSemester = document.getElementById("note-semester");

    const prevCourse = filterCourse.value;
    const prevProgram = filterProgram.value;
    const prevSemester = filterSemester.value;

    filterCourse.innerHTML =
      '<option value="">Course</option>' +
      uniqueCourses
        .map(function (c) {
          return `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`;
        })
        .join("");

    filterProgram.innerHTML = '<option value="">Program</option>' + programGroupsHTML;
    filterSemester.innerHTML = '<option value="">Semester</option>' + semesterOptions.join("");

    uploadProgram.innerHTML = programGroupsHTML;
    uploadSemester.innerHTML = semesterOptions.join("");

    filterCourse.value = prevCourse;
    filterProgram.value = prevProgram;
    filterSemester.value = prevSemester;
  }

  function renderNotes() {
    const container = document.getElementById("notes-list");
    const searchVal = document.getElementById("notes-search").value.trim().toLowerCase();
    const courseVal = document.getElementById("filter-course").value;
    const programVal = document.getElementById("filter-program").value;
    const semesterVal = document.getElementById("filter-semester").value;

    const filtered = state.notes.filter(function (note) {
      const matchesSearch =
        !searchVal ||
        note.title.toLowerCase().includes(searchVal) ||
        note.course.toLowerCase().includes(searchVal) ||
        note.author.toLowerCase().includes(searchVal) ||
        note.preview.toLowerCase().includes(searchVal);
      const matchesCourse = !courseVal || note.course === courseVal;
      const matchesProgram = !programVal || note.program === programVal;
      const matchesSemester = !semesterVal || note.semester === semesterVal;
      return matchesSearch && matchesCourse && matchesProgram && matchesSemester;
    });

    if (filtered.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No notes match your search or filters. Try clearing a filter or upload a new note!</div>';
      return;
    }

    container.innerHTML = filtered
      .map(function (note) {
        const saved = isBookmarked(note.id);
        return `
          <article class="item-card">
            <div class="item-card__top">
              <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
                <span class="hex-badge hex-badge--sm" aria-hidden="true">${escapeHTML(note.fileType.slice(0, 3).toUpperCase())}</span>
                <span class="pill">${escapeHTML(note.course)}</span>
                <span class="pill pill--yellow">${escapeHTML(note.semester)}</span>
              </div>
              <button
                type="button"
                class="icon-btn icon-btn--light ${saved ? "icon-btn--active" : ""}"
                data-bookmark-id="${escapeHTML(note.id)}"
                aria-label="${saved ? "Remove bookmark from note" : "Bookmark note"}"
                aria-pressed="${saved}"
              >
                ${bookmarkIconSVG(saved)}
              </button>
            </div>
            <h3 class="item-card__title">${escapeHTML(note.title)}</h3>
            <p class="item-card__preview">${escapeHTML(note.preview)}</p>
            <div class="item-card__footer">
              <span>${escapeHTML(note.author)} · ${escapeHTML(note.date)}</span>
              <button type="button" class="btn btn--ghost" data-view-note="${escapeHTML(note.id)}">View / Download</button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function setupNotesControls() {
    const toggleBtn = document.getElementById("toggle-upload-btn");
    const cancelBtn = document.getElementById("cancel-upload-btn");
    const panel = document.getElementById("upload-note-panel");
    const form = document.getElementById("upload-note-form");
    const errorEl = document.getElementById("upload-note-error");

    function setPanelOpen(open) {
      panel.hidden = !open;
      toggleBtn.setAttribute("aria-expanded", String(open));
      if (open) {
        document.getElementById("note-title").focus();
      }
    }

    toggleBtn.addEventListener("click", function () {
      setPanelOpen(panel.hidden);
    });
    cancelBtn.addEventListener("click", function () {
      setPanelOpen(false);
    });

    ["notes-search", "filter-course", "filter-program", "filter-semester"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", renderNotes);
      document.getElementById(id).addEventListener("change", renderNotes);
    });

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const title = document.getElementById("note-title").value.trim();
      const course = document.getElementById("note-course").value.trim().toUpperCase();
      const program = document.getElementById("note-program").value;
      const semester = document.getElementById("note-semester").value;
      const fileType = document.getElementById("note-filetype").value;
      const fileInput = document.getElementById("note-file");
      const content = document.getElementById("note-content").value.trim();

      if (!title || !course || !content) {
        errorEl.textContent = "Please fill in the note title, course code, and note summary.";
        return;
      }

      errorEl.textContent = "";
      const user = getCurrentUser();
      const file = fileInput.files?.[0];
      if(file && file.size > 500 * 1024){errorEl.textContent="Choose a file no larger than 500 KB for this local demo.";return;}
      const pickedFile = file?.name || "";
      let attachment = "";
      if(file){try{attachment=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});}catch(e){errorEl.textContent="Could not read this attachment.";return;}}

      state.notes.unshift({
        id: `note-${Date.now()}`,
        title: title,
        course: course,
        program: program,
        semester: semester,
        author: user.name || "Humber Student",
        date: getTodayISO(),
        fileType: fileType,
        attachment: attachment,
        fileName: pickedFile || `${course.toLowerCase().replace(/\s+/g, "-")}-note.txt`,
        preview: content.length > 120 ? content.slice(0, 117) + "..." : content,
        content: content
      });

      try{saveAppState(state);}catch(e){state.notes.shift();errorEl.textContent="Browser storage is full. Try a smaller file or a text note.";return;}
      form.reset();
      setPanelOpen(false);
      populateNoteDropdowns();
      renderAll();
      showToast("Note published!");
    });
  }

  /* ------------------------------------------------------------------------
     Note Preview Bottom-Sheet Modal
     ------------------------------------------------------------------------ */
  function openNoteModal(noteId) {
    const note = state.notes.find(function (n) {
      return n.id === noteId;
    });
    if (!note) return;

    currentModalNote = note;
    document.getElementById("modal-note-course").textContent = `${note.course} · ${note.fileType}`;
    document.getElementById("modal-note-title").textContent = note.title;
    document.getElementById("modal-note-meta").textContent = `By ${note.author} · ${note.date} · ${note.fileName}`;
    document.getElementById("modal-note-content").textContent = note.content || note.preview;

    document.getElementById("note-modal").hidden = false;
    document.getElementById("close-modal-btn").focus();
  }

  function closeNoteModal() {
    const modal = document.getElementById("note-modal");
    if (modal && !modal.hidden) {
      modal.hidden = true;
      currentModalNote = null;
    }
  }

  function setupModal() {
    const modal = document.getElementById("note-modal");
    document.getElementById("close-modal-btn").addEventListener("click", closeNoteModal);
    document.getElementById("modal-close-footer-btn").addEventListener("click", closeNoteModal);

    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        closeNoteModal();
      }
    });

    document.getElementById("modal-download-btn").addEventListener("click", function () {
      if (!currentModalNote) return;
      if(currentModalNote.attachment){const link=document.createElement("a");link.href=currentModalNote.attachment;link.download=currentModalNote.fileName;document.body.appendChild(link);link.click();link.remove();showToast("Attachment downloaded");return;}
      const textBlob = new Blob(
        [
          `${currentModalNote.title}\nCourse: ${currentModalNote.course}\nAuthor: ${currentModalNote.author}\nDate: ${currentModalNote.date}\n\n${currentModalNote.content || currentModalNote.preview}\n`
        ],
        { type: "text/plain;charset=utf-8" }
      );
      const url = URL.createObjectURL(textBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = (currentModalNote.fileName || "hive-help-note").replace(/\.[^.]+$/, "") + ".txt";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast("Text note downloaded!");
    });
  }

  /* ------------------------------------------------------------------------
     Questions Tab
     ------------------------------------------------------------------------ */
  function renderQuestions() {
    const container = document.getElementById("questions-list");

    const course = document.getElementById("question-filter-course").value;
    const status = document.getElementById("question-filter-status").value;
    const questions = state.questions.filter(q=>(!course||q.course===course)&&(!status||(status==="open"?!q.answered:q.answered)));
    if (!questions.length) {
      container.innerHTML = '<div class="empty-state">No questions posted yet. Ask the first question!</div>';
      return;
    }

    container.innerHTML = questions
      .map(function (q) {
        const saved = isBookmarked(q.id);
        const repliesHTML = (q.replies || [])
          .map(function (reply) {
            return `
              <div class="reply-item">
                <div class="reply-item__meta"><strong>${escapeHTML(reply.author)}</strong> · ${escapeHTML(reply.date)}</div>
                <div>${escapeHTML(reply.text)}</div>
              </div>
            `;
          })
          .join("");

        return `
          <article class="item-card" id="question-${escapeHTML(q.id)}">
            <div class="item-card__top">
              <div style="display: flex; align-items: center; gap: 0.4rem; flex-wrap: wrap;">
                <span class="pill">${escapeHTML(q.course)}</span>
                ${
                  q.answered
                    ? '<span class="pill pill--success">Answered</span>'
                    : '<span class="pill pill--yellow">Open</span>'
                }
              </div>
              <button
                type="button"
                class="icon-btn icon-btn--light ${saved ? "icon-btn--active" : ""}"
                data-bookmark-id="${escapeHTML(q.id)}"
                aria-label="${saved ? "Remove bookmark from question" : "Bookmark question"}"
                aria-pressed="${saved}"
              >
                ${bookmarkIconSVG(saved)}
              </button>
            </div>

            <h3 class="item-card__title">${escapeHTML(q.title)}</h3>
            <p class="item-card__preview">${escapeHTML(q.details)}</p>
            <div style="font-size: 0.76rem; color: var(--text-muted);">
              Asked by ${escapeHTML(q.author)} · ${escapeHTML(q.date)}
            </div>

            <div class="qa-actions">
              <button
                type="button"
                class="btn btn--ghost"
                data-upvote-id="${escapeHTML(q.id)}"
                aria-pressed="${Boolean(q.upvoted)}"
              >
                ▲ Upvote (${q.upvotes || 0})
              </button>
              <button
                type="button"
                class="btn btn--ghost"
                data-answered-id="${escapeHTML(q.id)}"
                aria-pressed="${Boolean(q.answered)}"
              >
                ${q.answered ? "✓ Answered" : "Mark as Answered"}
              </button>
            </div>

            <div class="replies-box">
              ${repliesHTML || '<div style="font-size: 0.8rem; color: var(--text-muted);">No replies yet.</div>'}
              <form class="reply-form" data-reply-form="${escapeHTML(q.id)}">
                <label class="sr-only" for="reply-input-${escapeHTML(q.id)}">Write a reply</label>
                <input
                  class="form-input"
                  type="text"
                  id="reply-input-${escapeHTML(q.id)}"
                  placeholder="Share an explanation..."
                  required
                >
                <button type="submit" class="btn btn--primary">Answer</button>
              </form>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function setupQuestionsControls() {
    const toggleBtn = document.getElementById("toggle-question-btn");
    const cancelBtn = document.getElementById("cancel-question-btn");
    const panel = document.getElementById("ask-question-panel");
    const form = document.getElementById("ask-question-form");
    const errorEl = document.getElementById("ask-question-error");

    function setPanelOpen(open) {
      panel.hidden = !open;
      toggleBtn.setAttribute("aria-expanded", String(open));
      if (open) {
        document.getElementById("question-title").focus();
      }
    }

    toggleBtn.addEventListener("click", function () {
      setPanelOpen(panel.hidden);
    });
    cancelBtn.addEventListener("click", function () {
      setPanelOpen(false);
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const title = document.getElementById("question-title").value.trim();
      const course = document.getElementById("question-course").value.trim().toUpperCase();
      const details = document.getElementById("question-details").value.trim();

      if (!title || !course || !details) {
        errorEl.textContent = "Please enter a question title, course tag, and details.";
        return;
      }

      errorEl.textContent = "";
      const user = getCurrentUser();
      state.questions.unshift({
        id: `q-${Date.now()}`,
        title: title,
        course: course,
        author: user.name || "Humber Student",
        date: getTodayISO(),
        details: details,
        upvotes: 1,
        upvoted: true,
        answered: false,
        replies: []
      });

      const notify=document.getElementById("question-notify").checked;
      if(notify){state.notifications.unshift({id:`n-${Date.now()}`,text:`Demo alert to ${user.program}: ${title}`,questionId:state.questions[0].id,time:"Just now"});}
      saveAppState(state);
      form.reset(); setPanelOpen(false);populateNoteDropdowns();
      document.getElementById("question-filter-course").value="";
      document.getElementById("question-filter-status").value="open";
      renderAll();renderNotifications();
      showToast(notify?"Question posted · demo alert created":"Question posted");
    });
  }

  /* ------------------------------------------------------------------------
     Events & Assignments Checklists
     ------------------------------------------------------------------------ */
  function renderChecklistRowHTML(item, kind) {
    return `
      <li class="checklist-row ${item.completed ? "is-done" : ""}">
        <label class="checklist-row__label">
          <input
            type="checkbox"
            class="checklist-circle" title="Mark complete or undo" aria-label="Mark ${escapeHTML(item.title)} complete or undo"
            data-check-kind="${kind}"
            data-check-id="${escapeHTML(item.id)}"
            ${item.completed ? "checked" : ""}
          >
          <span>
            <span class="checklist-row__title">${escapeHTML(item.title)}</span>
            <span class="checklist-row__details">${item.dueDate ? escapeHTML(item.dueDate)+" · " : ""}${escapeHTML(item.details)}</span>
          </span>
        </label>
        <button
          type="button"
          class="icon-btn icon-btn--light ${item.bookmarked ? "icon-btn--active" : ""}"
          data-flag-kind="${kind}"
          data-flag-id="${escapeHTML(item.id)}"
          title="Flag as important or remove flag" aria-label="${item.bookmarked ? "Remove priority flag" : "Flag as important"}"
          aria-pressed="${Boolean(item.bookmarked)}"
        >
          ${flagIconSVG(Boolean(item.bookmarked))}<span class="flag-label">${item.bookmarked ? "Flagged" : "Flag"}</span>
        </button>
      </li>
    `;
  }

  function renderEvents() {
    const list = document.getElementById("events-list");
    const items = showBookmarkedEventsOnly
      ? state.events.filter(function (ev) {
          return ev.bookmarked;
        })
      : state.events;

    if (!items.length) {
      list.innerHTML = '<li class="empty-state">No bookmarked events yet.</li>';
      return;
    }

    list.innerHTML = items
      .map(function (ev) {
        return renderChecklistRowHTML(ev, "event");
      })
      .join("");
  }

  function renderAssignments() {
    const list = document.getElementById("assignments-list");
    if (!state.assignments.length) {
      list.innerHTML = '<li class="empty-state">No assignments listed yet.</li>';
      return;
    }

    list.innerHTML = state.assignments
      .map(function (as) {
        return renderChecklistRowHTML(as, "assignment");
      })
      .join("");
  }

  function setupChecklistControls() {
    const eventsFilterBtn = document.getElementById("events-filter-btn");
    eventsFilterBtn.addEventListener("click", function () {
      showBookmarkedEventsOnly = !showBookmarkedEventsOnly;
      eventsFilterBtn.setAttribute("aria-pressed", String(showBookmarkedEventsOnly));
      eventsFilterBtn.textContent = showBookmarkedEventsOnly ? "All Events" : "Bookmarked";
      renderEvents();
    });

    const toggleAssignBtn = document.getElementById("toggle-assignment-btn");
    const cancelAssignBtn = document.getElementById("cancel-assignment-btn");
    const assignPanel = document.getElementById("add-assignment-panel");
    const assignForm = document.getElementById("add-assignment-form");
    const assignError = document.getElementById("add-assignment-error");

    function setAssignOpen(open) {
      assignPanel.hidden = !open;
      toggleAssignBtn.setAttribute("aria-expanded", String(open));
      if (open) {
        document.getElementById("assignment-title").focus();
      }
    }

    toggleAssignBtn.addEventListener("click", function () {
      setAssignOpen(assignPanel.hidden);
    });
    cancelAssignBtn.addEventListener("click", function () {
      setAssignOpen(false);
    });

    assignForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const title = document.getElementById("assignment-title").value.trim();
      const details = document.getElementById("assignment-details").value.trim();
      const dueDate = document.getElementById("assignment-due").value;

      if (!title || !dueDate) {
        assignError.textContent = "Please enter a title and due date.";
        return;
      }

      assignError.textContent = "";
      state.assignments.unshift({
        id: `as-${Date.now()}`,
        dueDate: dueDate,
        title: title,
        details: details,
        completed: false,
        bookmarked: false
      });

      saveAppState(state);
      assignForm.reset();
      setAssignOpen(false);
      renderAll();
      showToast("Assignment added!");
    });
  }

  /* ------------------------------------------------------------------------
     Delegated Interactions
     ------------------------------------------------------------------------ */
  function setupDelegatedActions() {
    const main = document.getElementById("dashboard-main");

    main.addEventListener("click", function (event) {
      const task=event.target.closest("[data-dashboard-tab]");if(task){switchTab(task.dataset.dashboardTab);const target=Array.from(document.querySelectorAll("[data-check-id]")).find(el=>el.dataset.checkId===task.dataset.dashboardTask&&!el.closest('[hidden]'));target?.closest(".checklist-row")?.scrollIntoView({block:"center"});return;}
      if(event.target.closest("[data-dashboard-notifications]")){event.stopPropagation();document.getElementById("notifications-btn").click();return;}
      const spaceNote=event.target.closest("[data-space-notes]"),spaceQ=event.target.closest("[data-space-questions]"),openQ=event.target.closest("[data-open-question]");
      if(spaceNote){document.getElementById("filter-course").value=spaceNote.dataset.spaceNotes;document.getElementById("filter-program").value="";document.getElementById("filter-semester").value="";document.getElementById("notes-search").value="";document.getElementById("note-course").value=spaceNote.dataset.spaceNotes;renderNotes();switchTab("notes");return;}
      if(spaceQ||openQ){document.getElementById("question-filter-course").value=spaceQ?spaceQ.dataset.spaceQuestions:"";document.getElementById("question-filter-status").value="";if(spaceQ)document.getElementById("question-course").value=spaceQ.dataset.spaceQuestions;renderQuestions();switchTab("questions");if(openQ)document.getElementById("question-"+openQ.dataset.openQuestion)?.scrollIntoView({block:"start"});return;}
      const bookmarkBtn = event.target.closest("[data-bookmark-id]");
      if (bookmarkBtn) {
        toggleBookmark(bookmarkBtn.dataset.bookmarkId);
        return;
      }

      const viewNoteBtn = event.target.closest("[data-view-note]");
      if (viewNoteBtn) {
        openNoteModal(viewNoteBtn.dataset.viewNote);
        return;
      }

      const jumpQuestionsBtn = event.target.closest("[data-jump-questions]");
      if (jumpQuestionsBtn) {
        switchTab("questions");
        return;
      }

      const upvoteBtn = event.target.closest("[data-upvote-id]");
      if (upvoteBtn) {
        const q = state.questions.find(function (item) {
          return item.id === upvoteBtn.dataset.upvoteId;
        });
        if (q) {
          q.upvoted = !q.upvoted;
          q.upvotes = Math.max(0, (q.upvotes || 0) + (q.upvoted ? 1 : -1));
          saveAppState(state);
          renderQuestions();
        }
        return;
      }

      const answeredBtn = event.target.closest("[data-answered-id]");
      if (answeredBtn) {
        const q = state.questions.find(function (item) {
          return item.id === answeredBtn.dataset.answeredId;
        });
        if (q) {
          q.answered = !q.answered;
          if(q.answered && (isBookmarked(q.id)||q.author===getCurrentUser().name)){state.notifications.unshift({id:`n-${Date.now()}`,text:`Question marked answered: ${q.title}`,questionId:q.id,time:"Just now"});renderNotifications();}
          saveAppState(state);
          renderAll();
          showToast(q.answered ? "Marked as answered" : "Reopened question");
        }
        return;
      }

      const flagBtn = event.target.closest("[data-flag-id]");
      if (flagBtn) {
        const list = flagBtn.dataset.flagKind === "event" ? state.events : flagBtn.dataset.flagKind === "reminder" ? state.reminders : state.assignments;
        const item = list.find(function (entry) {
          return entry.id === flagBtn.dataset.flagId;
        });
        if (item) {
          item.bookmarked = !item.bookmarked;
          saveAppState(state);
          renderAll();
          showToast(item.bookmarked ? "Flagged item" : "Flag removed");
        }
      }
    });

    main.addEventListener("change", function (event) {
      const checkbox = event.target.closest("[data-check-id]");
      if (!checkbox) return;

      const list = checkbox.dataset.checkKind === "event" ? state.events : checkbox.dataset.checkKind === "reminder" ? state.reminders : state.assignments;
      const item = list.find(function (entry) {
        return entry.id === checkbox.dataset.checkId;
      });
      if (item) {
        item.completed = checkbox.checked;
        saveAppState(state);
        renderAll();
      }
    });

    main.addEventListener("submit", function (event) {
      const replyForm = event.target.closest("[data-reply-form]");
      if (!replyForm) return;
      event.preventDefault();

      const qId = replyForm.dataset.replyForm;
      const input = replyForm.querySelector("input");
      const text = input.value.trim();
      if (!text) return;

      const question = state.questions.find(function (item) {
        return item.id === qId;
      });
      if (!question) return;

      const user = getCurrentUser();
      if (!Array.isArray(question.replies)) {
        question.replies = [];
      }
      question.replies.push({
        id: `r-${Date.now()}`,
        author: user.name || "Humber Student",
        date: getTodayISO(),
        text: text
      });

      if(isBookmarked(question.id)||question.author===user.name){state.notifications.unshift({id:`n-${Date.now()}`,text:`New reply: ${question.title}`,questionId:question.id,time:"Just now"});}
      saveAppState(state);
      renderAll();renderNotifications();
      showToast("Reply posted!");
    });
  }

  let selectedDate=getTodayISO(),calendarMonth=selectedDate.slice(0,7);
  function renderReminders(){document.getElementById("reminders-list").innerHTML=state.reminders.map(r=>renderChecklistRowHTML(r,"reminder")).join("")||'<li class="empty-state">No reminders yet. Add one to get started.</li>';}
  function renderCalendar(){
    const [y,m]=calendarMonth.split("-").map(Number),start=new Date(y,m-1,1),count=new Date(y,m,0).getDate(),items=[...state.assignments.map(a=>({...a,kind:"assignment"})),...state.reminders.map(a=>({...a,kind:"reminder"}))];
    document.getElementById("calendar-month").textContent=start.toLocaleDateString("en-CA",{month:"long",year:"numeric"});
    let html=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=>`<span class="calendar-weekday">${d}</span>`).join("")+"<span></span>".repeat(start.getDay());
    for(let d=1;d<=count;d++){const date=calendarMonth+"-"+String(d).padStart(2,"0"),day=items.filter(a=>a.dueDate===date);html+=`<button class="calendar-cell ${date===selectedDate?"is-selected":""}" data-calendar-date="${date}" aria-pressed="${date===selectedDate}" aria-label="${date}, ${day.length} items"><span>${d}</span><span class="calendar-dots">${day.some(a=>a.kind==="assignment")?'<i class="assignment-dot"></i>':''}${day.some(a=>a.kind==="reminder")?'<i class="reminder-dot"></i>':''}</span></button>`;}
    document.getElementById("calendar-grid").innerHTML=html;
    document.getElementById("calendar-day-title").textContent=new Date(selectedDate+"T12:00:00").toLocaleDateString("en-CA",{weekday:"long",month:"long",day:"numeric"});
    document.getElementById("calendar-agenda").innerHTML=items.filter(a=>a.dueDate===selectedDate).map(a=>renderChecklistRowHTML({...a,title:(a.kind==="assignment"?"Assignment · ":"Reminder · ")+a.title},a.kind)).join("")||'<li class="empty-state">Nothing scheduled for this day.</li>';
  }
  function setupNewControls(){
    const form=document.getElementById("reminder-form"),toggle=document.getElementById("toggle-reminder");const open=v=>{form.hidden=!v;toggle.setAttribute("aria-expanded",String(v));};toggle.addEventListener("click",()=>open(form.hidden));document.getElementById("cancel-reminder").addEventListener("click",()=>open(false));form.addEventListener("submit",e=>{e.preventDefault();const title=document.getElementById("reminder-title").value.trim(),dueDate=document.getElementById("reminder-date").value;if(!title||!dueDate)return;state.reminders.unshift({id:"rem-"+Date.now(),title,dueDate,details:document.getElementById("reminder-details").value.trim(),completed:false,bookmarked:false});saveAppState(state);form.reset();open(false);renderAll();showToast("Reminder added");});
    document.getElementById("calendar-btn").addEventListener("click",()=>switchTab("calendar"));
    function shift(delta){const [y,m]=calendarMonth.split("-").map(Number),d=new Date(y,m-1+delta,1);calendarMonth=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");selectedDate=calendarMonth+"-01";renderCalendar();}
    document.getElementById("calendar-prev").addEventListener("click",()=>shift(-1));document.getElementById("calendar-next").addEventListener("click",()=>shift(1));document.getElementById("calendar-today").addEventListener("click",()=>{selectedDate=getTodayISO();calendarMonth=selectedDate.slice(0,7);renderCalendar();});document.getElementById("calendar-grid").addEventListener("click",e=>{const b=e.target.closest("[data-calendar-date]");if(b){selectedDate=b.dataset.calendarDate;const keyboard=e.detail===0;renderCalendar();if(keyboard)document.querySelector(`[data-calendar-date="${selectedDate}"]`)?.focus({preventScroll:true});const panel=document.getElementById("calendar-day-panel"),main=document.getElementById("dashboard-main");if(panel.getBoundingClientRect().top<main.getBoundingClientRect().top+8){main.scrollTop=Math.max(0,main.scrollTop+panel.getBoundingClientRect().top-main.getBoundingClientRect().top-12);}}});
    const buzz=document.getElementById("buzz-toggle"),key="hiveBuzz_"+getCurrentUser().email;const sync=()=>{document.body.classList.toggle("buzz-off",!buzz.checked);localStorage.setItem(key,buzz.checked?"1":"0");};buzz.checked=localStorage.getItem(key)!=="0";buzz.addEventListener("change",sync);sync();
  }
  function renderAll() {
    renderHome();
    renderSpaces();
    renderNotes();
    renderQuestions();
    renderEvents();
    renderAssignments();renderReminders();renderCalendar();
  }

  document.addEventListener("DOMContentLoaded", async function () {
    state = await loadAppState();

    renderStudentProfile();
    renderNotifications();
    populateNoteDropdowns();

    setupTopbarControls();
    setupTabs();
    setupNotesControls();
    setupQuestionsControls();
    setupChecklistControls();
    setupModal();
    setupDelegatedActions();
    setupSpaces();setupNewControls();setupDashboardRow();

    renderAll();
    switchTab(activeTab);updateDashboardArrows();
  });
})();
