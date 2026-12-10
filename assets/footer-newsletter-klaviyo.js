/**
 * Pre-check Klaviyo footer newsletter brand-interest checkboxes by page brand.
 * Form markup is injected async by klaviyo.js; uses MutationObserver until checkboxes exist.
 */
(function () {
  var LABEL_MATCH = {
    'mr-bubble': ['mr. bubble'],
    'village-naturals-therapy': ['village naturals therapy'],
  };

  function resolveBrandKey() {
    var section = document.querySelector(
      '.footer-newsletter--mr-bubble, .footer-newsletter--village-naturals-therapy'
    );
    if (section) {
      if (section.classList.contains('footer-newsletter--mr-bubble')) return 'mr-bubble';
      if (section.classList.contains('footer-newsletter--village-naturals-therapy')) {
        return 'village-naturals-therapy';
      }
    }
    var body = document.body;
    if (body.classList.contains('mr-bubble')) return 'mr-bubble';
    if (body.classList.contains('village-naturals-therapy')) return 'village-naturals-therapy';
    return null;
  }

  function textMatchesBrand(text, brandKey) {
    var normalized = (text || '').replace(/\s+/g, ' ').trim().toLowerCase();
    var needles = LABEL_MATCH[brandKey];
    if (!needles || !normalized) return false;
    return needles.some(function (needle) {
      return normalized.indexOf(needle) !== -1;
    });
  }

  function markChecked(input) {
    if (!input || input.type !== 'checkbox' || input.checked) return false;
    input.checked = true;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  function checkboxForLabel(formRoot, label) {
    if (!label) return null;
    var id = label.getAttribute('for');
    if (id) {
      var byId = formRoot.querySelector('#' + CSS.escape(id));
      if (byId && byId.type === 'checkbox') return byId;
    }
    var prev = label.previousElementSibling;
    if (prev && prev.type === 'checkbox') return prev;
    return label.querySelector('input[type="checkbox"]');
  }

  function precheckForm(formRoot, brandKey) {
    if (!formRoot || !brandKey) return false;
    var changed = false;

    formRoot.querySelectorAll('fieldset label').forEach(function (label) {
      if (!textMatchesBrand(label.textContent, brandKey)) return;
      if (markChecked(checkboxForLabel(formRoot, label))) changed = true;
    });

    formRoot.querySelectorAll('fieldset input[type="checkbox"]').forEach(function (input) {
      var label = input.id ? formRoot.querySelector('label[for="' + CSS.escape(input.id) + '"]') : null;
      if (!label) label = input.nextElementSibling;
      if (label && label.tagName === 'LABEL' && textMatchesBrand(label.textContent, brandKey)) {
        if (markChecked(input)) changed = true;
      }
    });

    return changed;
  }

  function initContainer(container) {
    var brandKey = resolveBrandKey();
    if (!brandKey) return;

    var done = false;
    var attempt = function () {
      if (done) return;
      var form = container.querySelector('.klaviyo-form');
      if (!form) return;
      if (precheckForm(form, brandKey)) done = true;
    };

    attempt();

    var observer = new MutationObserver(function () {
      attempt();
      if (done) observer.disconnect();
    });
    observer.observe(container, { childList: true, subtree: true });

    window.setTimeout(function () {
      observer.disconnect();
    }, 30000);
  }

  function boot() {
    document.querySelectorAll('.footer-newsletter__form').forEach(initContainer);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();