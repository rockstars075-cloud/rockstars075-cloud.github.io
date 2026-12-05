/* نکاح نامہ – sidebar link + tool tile (auto-detects the site's own markup) */
(function () {
  var PAGE = 'nikah-nama.html';
  var ICON = 'nikah-icon.png';
  var ICON_SM = 'nikah-icon-64.png';
  var TITLE = 'نکاح نامہ';
  var DESC = 'آن لائن نکاح نامہ فارم بھریں اور PDF بنائیں';

  function img(src, size, radius) {
    var i = document.createElement('img');
    i.src = src; i.alt = ''; i.width = size; i.height = size; i.draggable = false;
    i.style.cssText = 'width:' + size + 'px;height:' + size + 'px;border-radius:' + radius +
      'px;object-fit:cover;display:block;flex:none;box-shadow:0 2px 8px rgba(160,20,70,.28)';
    return i;
  }
  function go(el) {
    el.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
      location.href = PAGE;
    }, true);
    if (el.tagName === 'A') el.setAttribute('href', PAGE);
    el.style.cursor = 'pointer';
  }
  function findText(re) {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n, out = [];
    while ((n = w.nextNode())) {
      if (re.test(n.nodeValue) && !/^(SCRIPT|STYLE|NOSCRIPT)$/.test(n.parentNode.tagName)) out.push(n);
    }
    return out;
  }

  /* 1) left sidebar: "Marriage Form" -> bride icon + نکاح نامہ */
  function fixSidebar() {
    findText(/^\s*Marriage\s*Form\s*$/i).forEach(function (t) {
      var label = t.parentNode;
      var item = label.closest('a,button,li,[onclick],[role="button"],[role="link"]') || label.parentNode;
      if (item.getAttribute('data-nikah')) return;
      item.setAttribute('data-nikah', '1');
      t.nodeValue = TITLE;
      var ic = null, k;
      for (k = 0; k < item.children.length; k++) {
        var c = item.children[k];
        if (c !== label && !c.contains(label) && !label.contains(c) && c.textContent.trim().length <= 3) { ic = c; break; }
      }
      var im = img(ICON_SM, 26, 8);
      im.style.display = 'inline-block'; im.style.verticalAlign = 'middle';
      if (ic) { ic.textContent = ''; ic.appendChild(im); }
      else item.insertBefore(im, item.firstChild);
      go(item);
    });
  }

  /* 2) tools tiles: clone an existing tile so the style matches, then re-dress it */
  function fixTile() {
    if (document.querySelector('[data-nikah-tile]')) return;
    var d = findText(/Size,\s*colou?r\s*and\s*DPI\s*details/i)[0] ||
            findText(/Many images,\s*ZIP download/i)[0];
    if (!d) return;
    var tile = d.parentNode, grid = null;
    while (tile && tile.parentNode && tile !== document.body) {
      var sibs = [].filter.call(tile.parentNode.children, function (x) { return x.tagName === tile.tagName; });
      if (sibs.length >= 4) { grid = tile.parentNode; break; }
      tile = tile.parentNode;
    }
    if (!grid) return;
    var cl = tile.cloneNode(true);
    cl.removeAttribute('id'); cl.removeAttribute('onclick'); cl.removeAttribute('data-nikah');
    cl.classList.remove('active', 'selected', 'featured', 'on');
    cl.setAttribute('data-nikah-tile', '1');
    /* find description + title text nodes inside the clone */
    var w = document.createTreeWalker(cl, NodeFilter.SHOW_TEXT, null), n, texts = [];
    while ((n = w.nextNode())) if (n.nodeValue.trim()) texts.push(n);
    if (texts.length >= 2) {
      texts[texts.length - 1].nodeValue = DESC;
      texts[texts.length - 2].nodeValue = TITLE;
      var iconHost = null, first = cl.firstElementChild;
      if (first && !first.contains(texts[texts.length - 1]) && !first.contains(texts[texts.length - 2])) iconHost = first;
      var big = img(ICON, 52, 15);
      if (iconHost) {
        iconHost.textContent = '';
        iconHost.style.background = 'none'; iconHost.style.padding = '0';
        iconHost.style.width = '52px'; iconHost.style.height = '52px';
        iconHost.appendChild(big);
      } else cl.insertBefore(big, cl.firstChild);
    }
    go(cl);
    var info = findText(/^\s*Info\s*$/)[0];
    var infoTile = info && info.parentNode.closest('[data-nikah-tile]') ? null : tile;
    grid.insertBefore(cl, infoTile ? infoTile.nextSibling : null);
  }

  function run() { try { fixSidebar(); fixTile(); } catch (e) { /* never break the site */ } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  window.addEventListener('load', run);
  /* some menus are drawn by JS a moment later: keep watching for ~15 s */
  try {
    var timer, mo = new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(run, 150); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 15000);
  } catch (e) {}
})();
