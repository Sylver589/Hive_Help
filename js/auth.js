/* ==========================================================================
   Hive Help — Authentication & New Student Registration Validation
   ========================================================================== */

(function () {
  function setFieldError(inputEl, errorEl, message) {
    if (message) {
      inputEl.classList.add("is-invalid");
      inputEl.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      inputEl.classList.remove("is-invalid");
      inputEl.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }
  }

  function setupLoginForm() {
    const form = document.getElementById("login-form");
    if (!form) return;

    const emailInput = document.getElementById("login-email");
    const passwordInput = document.getElementById("login-password");
    const emailError = document.getElementById("login-email-error");
    const passwordError = document.getElementById("login-password-error");

    const suggestion=document.getElementById("email-suggestion");
    const candidate=()=>{const v=emailInput.value.trim();return /^[^\s@]+$/.test(v)?v+"@humber.ca":"";};
    function showSuggestion(){const c=candidate();suggestion.hidden=!c;suggestion.textContent=c?`Use ${c} · Tab`:"";}
    function completeEmail(){const c=candidate();if(c){emailInput.value=c;suggestion.hidden=true;}return c;}
    emailInput.addEventListener("input",showSuggestion);
    emailInput.addEventListener("keydown",e=>{if(e.key==="Tab"&&!e.shiftKey)completeEmail();});
    suggestion.addEventListener("mousedown",e=>e.preventDefault());suggestion.addEventListener("click",()=>{completeEmail();validateEmail();passwordInput.focus();});
    function validateEmail() {
      completeEmail();
      const val = emailInput.value.trim();
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!val) {
        setFieldError(emailInput, emailError, "Please enter your Humber email address.");
        return false;
      }
      if (!emailPattern.test(val)) {
        setFieldError(emailInput, emailError, "Please enter a valid email address (e.g., name@humber.ca).");
        return false;
      }
      setFieldError(emailInput, emailError, "");
      return true;
    }

    function validatePassword() {
      const val = passwordInput.value;
      if (!val) {
        setFieldError(passwordInput, passwordError, "Please enter your password.");
        return false;
      }
      if (val.length < 6) {
        setFieldError(passwordInput, passwordError, "Password must be at least 6 characters.");
        return false;
      }
      setFieldError(passwordInput, passwordError, "");
      return true;
    }

    emailInput.addEventListener("blur", validateEmail);
    passwordInput.addEventListener("blur", validatePassword);

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const isEmailOk = validateEmail();
      const isPassOk = validatePassword();

      if (!isEmailOk) {
        emailInput.focus();
        return;
      }
      if (!isPassOk) {
        passwordInput.focus();
        return;
      }

      const email = emailInput.value.trim();
      const rawName = email.split("@")[0].replace(/[._-]+/g, " ");
      const displayName = rawName
        .split(" ")
        .filter(Boolean)
        .map(function (part) {
          return part.charAt(0).toUpperCase() + part.slice(1);
        })
        .join(" ") || "Humber Student";

      const existing = window.HiveData.getSavedProfile(email) || {campus:"North",program:"Not selected",semester:"Not selected",nNumber:/^n\d{8}@/i.test(email)?email.split("@")[0].toUpperCase():"Not provided"};
      window.HiveData.setCurrentUser({
        ...existing,
        name: existing.name || displayName,
        email: email
      });

      window.location.href = "dashboard.html";
    });
  }

  async function populateRegisterDropdowns() {
    const campusSelect = document.getElementById("reg-campus");
    const programSelect = document.getElementById("reg-program");
    const semesterSelect = document.getElementById("reg-semester");
    if (!campusSelect || !programSelect || !semesterSelect) return;

    const appState = await window.HiveData.loadAppState();
    const { escapeHTML, buildProgramOptgroupsHTML } = window.HiveData;

    if (Array.isArray(appState.campuses) && appState.campuses.length) {
      campusSelect.innerHTML =
        '<option value="">Select your campus</option>' +
        appState.campuses
          .map(function (c) {
            return `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`;
          })
          .join("");
    }

    if (Array.isArray(appState.programGroups) && appState.programGroups.length) {
      programSelect.innerHTML =
        '<option value="">Select your program</option>' +
        buildProgramOptgroupsHTML(appState.programGroups);
    }

    if (Array.isArray(appState.semesters) && appState.semesters.length) {
      semesterSelect.innerHTML =
        '<option value="">Select your semester</option>' +
        appState.semesters
          .map(function (s) {
            return `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`;
          })
          .join("");
    }
  }

  // Retain the native dropdown (including faculty groupings), but narrow it as students type.
  function setupProgramSearch() {
    const select = document.getElementById("reg-program");
    const input = document.getElementById("reg-program-search");
    if (!select || !input) return;
    const clear = document.getElementById("clear-program-search");
    const status = document.getElementById("program-search-status");
    const original = Array.from(select.children).map(node => node.cloneNode(true));
    const normalize = text => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    function matches(option, group, terms) {
      const text = normalize(option.textContent + " " + group);
      const acronym = normalize(option.textContent).split(" ").filter(w => !["of", "and", "the", "in", "for"].includes(w)).map(w => w[0]).join("");
      const extra = option.textContent.toLowerCase().includes("multimedia design") ? " mmdd " : "";
      return terms.every(term => text.includes(term) || (acronym + extra).includes(term));
    }
    function filter() {
      const previous = select.value;
      const terms = normalize(input.value).split(" ").filter(Boolean);
      let count = 0;
      const fragment = document.createDocumentFragment();
      for (const node of original) {
        if (node.tagName === "OPTGROUP") {
          const group = node.cloneNode(false);
          for (const option of node.children) {
            if (matches(option, node.label, terms)) { group.append(option.cloneNode(true)); count++; }
          }
          if (group.children.length) fragment.append(group);
        } else if (!node.value || matches(node, "", terms)) {
          const option = node.cloneNode(true);
          if (!option.value) option.textContent = count === 0 && terms.length ? "Select a matching program" : "Select your program";
          else count++;
          fragment.append(option);
        }
      }
      select.replaceChildren(fragment);
      select.value = Array.from(select.options).some(o => o.value === previous) ? previous : "";
      if (!count) select.options[0].textContent = "No matching programs";
      status.textContent = count ? `${count} program${count === 1 ? "" : "s"}${terms.length ? " match your search" : " available"}.` : "No matches. Try another search or clear it.";
      clear.hidden = !input.value;
    }
    input.addEventListener("input", filter);
    input.addEventListener("keydown", event => {
      if (event.key === "Enter") {
        event.preventDefault();
        const options = Array.from(select.options).filter(o => o.value);
        if (options.length === 1) { select.value = options[0].value; select.dispatchEvent(new Event("change", {bubbles:true})); }
        select.focus();
      }
    });
    clear.addEventListener("click", () => { input.value = ""; filter(); input.focus(); });
    document.getElementById("program-search-wrap").hidden = false;
    filter();
  }

  function setupRegisterForm() {
    const form = document.getElementById("register-form");
    if (!form) return;

    const campusSelect = document.getElementById("reg-campus");
    const programSelect = document.getElementById("reg-program");
    const semesterSelect = document.getElementById("reg-semester");
    const nNumberInput = document.getElementById("reg-nnumber");

    const campusError = document.getElementById("reg-campus-error");
    const programError = document.getElementById("reg-program-error");
    const semesterError = document.getElementById("reg-semester-error");
    const nNumberError = document.getElementById("reg-nnumber-error");

    function validateSelect(selectEl, errorEl, label) {
      if (!selectEl.value) {
        setFieldError(selectEl, errorEl, `Please choose your ${label}.`);
        return false;
      }
      setFieldError(selectEl, errorEl, "");
      return true;
    }

    function validateNNumber() {
      const value = nNumberInput.value.trim();
      const nPattern = /^\d{8}$/;
      if (!value) {
        setFieldError(nNumberInput, nNumberError, "Please enter your Humber N# student ID.");
        return false;
      }
      if (!nPattern.test(value)) {
        setFieldError(
          nNumberInput,
          nNumberError,
          "Enter exactly eight digits after N."
        );
        return false;
      }
      nNumberInput.value = value;
      setFieldError(nNumberInput, nNumberError, "");
      return true;
    }

    campusSelect.addEventListener("change", function () {
      validateSelect(campusSelect, campusError, "campus");
    });
    programSelect.addEventListener("change", function () {
      validateSelect(programSelect, programError, "program");
    });
    semesterSelect.addEventListener("change", function () {
      validateSelect(semesterSelect, semesterError, "semester");
    });
    nNumberInput.addEventListener("input", function () {
      nNumberInput.value=nNumberInput.value.replace(/\D/g, "").slice(0,8);
      if (nNumberInput.classList.contains("is-invalid")) {
        validateNNumber();
      }
    });
    nNumberInput.addEventListener("blur", validateNNumber);

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const okCampus = validateSelect(campusSelect, campusError, "campus");
      const okProgram = validateSelect(programSelect, programError, "program");
      const okSemester = validateSelect(semesterSelect, semesterError, "semester");
      const okN = validateNNumber();

      if (!okCampus) {
        campusSelect.focus();
        return;
      }
      if (!okProgram) {
        programSelect.focus();
        return;
      }
      if (!okSemester) {
        semesterSelect.focus();
        return;
      }
      if (!okN) {
        nNumberInput.focus();
        return;
      }

      const nCode = "N"+nNumberInput.value.trim();
      window.HiveData.setCurrentUser({
        name: `Student ${nCode.slice(0, 5)}`,
        email: `${nCode.toLowerCase()}@humber.ca`,
        campus: campusSelect.value,
        program: programSelect.value,
        semester: semesterSelect.value,
        nNumber: nCode
      });

      window.location.href = "dashboard.html";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupLoginForm();

    setupRegisterForm();
    populateRegisterDropdowns().catch(error => console.warn("Using built-in program list:", error)).then(setupProgramSearch);
  });
})();
