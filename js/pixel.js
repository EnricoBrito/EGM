(function () {
  'use strict';

  /* ============================================================
     PIXEL DO META (Facebook / Instagram)

     1. Cole o ID do Pixel abaixo (Gerenciador de Eventos do Meta >
        Fontes de dados > o seu Pixel > número de 15-16 dígitos).
        Enquanto estiver vazio, nada é carregado e nenhum aviso aparece.

     2. PEDIR_CONSENTIMENTO = true mostra um aviso de cookies na primeira
        visita e só liga o Pixel se a pessoa aceitar (recomendado pela LGPD).
        Com false, o Pixel liga direto, sem aviso.

     Eventos enviados:
       PageView -> toda página aberta
       Lead     -> "Enviar pelo WhatsApp" do orçamento, com o pedido completo
                   (disparado pelo orcamento.js via window.egmTrack)
       Contact  -> qualquer outro botão ou link de WhatsApp do site
     ============================================================ */
  const PIXEL_ID = '';
  const PEDIR_CONSENTIMENTO = true;

  const STORE_KEY = 'egm-cookies';
  const pixelId = String(PIXEL_ID).replace(/\D/g, '');

  let enabled = false;
  window.egmTrack = function () {};
  if (!pixelId) return;

  const getChoice = () => { try { return localStorage.getItem(STORE_KEY); } catch (e) { return null; } };
  const setChoice = (v) => { try { localStorage.setItem(STORE_KEY, v); } catch (e) {} };

  function loadPixel() {
    if (enabled) return;
    enabled = true;
    /* código oficial do Meta */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', pixelId);
    window.fbq('track', 'PageView');
  }

  window.egmTrack = function (event, params) {
    if (enabled && window.fbq) window.fbq('track', event, params || {});
  };

  /* Contact: cliques em WhatsApp fora do botão do orçamento (esse manda Lead) */
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!a || a.id === 'orcWhatsapp') return;
    window.egmTrack('Contact', { content_name: (a.textContent || 'WhatsApp').trim().slice(0, 60) });
  }, true);

  /* ---------- aviso de cookies ---------- */
  function showBanner() {
    const bar = document.createElement('div');
    bar.className = 'consent';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Aviso de cookies');
    bar.innerHTML =
      '<p class="consent__text">Usamos cookies do Meta pra medir nossos anúncios. Você pode recusar.</p>' +
      '<div class="consent__actions">' +
      '<button type="button" class="consent__btn consent__btn--ghost" data-choice="recusado">Recusar</button>' +
      '<button type="button" class="consent__btn" data-choice="aceito">Aceitar</button>' +
      '</div>';
    document.body.appendChild(bar);

    const setOffset = () => document.documentElement.style.setProperty('--consent-h', bar.offsetHeight + 'px');
    document.body.classList.add('has-consent');
    setOffset();
    window.addEventListener('resize', setOffset);

    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-choice]');
      if (!btn) return;
      setChoice(btn.dataset.choice);
      if (btn.dataset.choice === 'aceito') loadPixel();
      window.removeEventListener('resize', setOffset);
      document.body.classList.remove('has-consent');
      bar.remove();
    });
  }

  const choice = getChoice();
  if (!PEDIR_CONSENTIMENTO || choice === 'aceito') loadPixel();
  else if (choice !== 'recusado') {
    if (document.body) showBanner();
    else document.addEventListener('DOMContentLoaded', showBanner);
  }
})();
