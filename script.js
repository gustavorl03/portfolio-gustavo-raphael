/* ============================================================
   PORTFÓLIO — Gustavo Raphael Lacerda De Lima
   Arquivo: script.js
   Descrição: Interações JavaScript compartilhadas por todas
              as páginas — tema, menu, animações e formulário.
   ============================================================ */

/* ------------------------------------------------------------
   1. ALTERNADOR DE TEMA CLARO / ESCURO
   Salva a preferência do usuário no localStorage para que
   ela persista entre as páginas e visitas futuras.
   ------------------------------------------------------------ */
function initTheme() {
  const toggleBtn = document.getElementById('theme-toggle');
  if (!toggleBtn) return;

  // Ler tema salvo ou usar 'light' como padrão
  const savedTheme = localStorage.getItem('theme') || 'light';
  document.body.setAttribute('data-theme', savedTheme);
  toggleBtn.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
  toggleBtn.setAttribute('aria-label', savedTheme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');

  // Evento de clique: alternar entre claro e escuro
  toggleBtn.addEventListener('click', function () {
    const current = document.body.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';

    document.body.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);

    toggleBtn.textContent = next === 'dark' ? '☀️' : '🌙';
    toggleBtn.setAttribute('aria-label', next === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');
  });
}

/* ------------------------------------------------------------
   2. MENU HAMBÚRGUER (MOBILE)
   Exibe/esconde o menu de navegação em telas pequenas.
   ------------------------------------------------------------ */
function initMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener('click', function () {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
    hamburger.textContent = isOpen ? '✕' : '☰';
  });

  // Fechar o menu ao clicar em qualquer link dele
  mobileMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      mobileMenu.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
      hamburger.textContent = '☰';
    });
  });
}

/* ------------------------------------------------------------
   3. ANIMAÇÕES DE ENTRADA — IntersectionObserver
   Elementos com a classe .fade-in aparecem suavemente
   conforme o usuário rola a página.
   ------------------------------------------------------------ */
function initFadeIn() {
  const elements = document.querySelectorAll('.fade-in');
  if (!elements.length) return;

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');

        // Animar barras de progresso (seção Formação)
        if (entry.target.hasAttribute('data-progress')) {
          const fill = entry.target.querySelector('.progress-fill');
          const pct  = entry.target.getAttribute('data-progress');
          if (fill) fill.style.width = pct + '%';
        }

        // Parar de observar após a animação
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  elements.forEach(function (el) { observer.observe(el); });
}

/* ------------------------------------------------------------
   4. VALIDAÇÃO E SIMULAÇÃO DE ENVIO DO FORMULÁRIO (contato.html)
   Verifica se todos os campos estão preenchidos corretamente
   antes de simular o envio e exibir mensagem de confirmação.
   ------------------------------------------------------------ */
function initContactForm() {
  const form      = document.getElementById('contact-form');
  if (!form) return;  // Sair se não estiver na página de contato

  const feedback  = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('submit-btn');

  // Expressão regular para validar formato de e-mail (usuario@dominio.com)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* Função auxiliar: exibir ou limpar erro de um campo específico */
  function setFieldError(fieldId, errorId, show) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(errorId);
    if (!field || !error) return;

    if (show) {
      field.style.borderColor = 'var(--error)';
      error.classList.add('show');
    } else {
      field.style.borderColor = '';
      error.classList.remove('show');
    }
  }

  /* Validação em tempo real ao sair de cada campo (evento blur) */
  document.getElementById('name').addEventListener('blur', function () {
    setFieldError('name', 'name-error', this.value.trim() === '');
  });

  document.getElementById('email').addEventListener('blur', function () {
    const invalid = this.value.trim() === '' || !emailRegex.test(this.value.trim());
    setFieldError('email', 'email-error', invalid);
  });

  document.getElementById('message').addEventListener('blur', function () {
    setFieldError('message', 'message-error', this.value.trim() === '');
  });

  /* Evento de envio do formulário */
  form.addEventListener('submit', function (event) {
    // Impede o comportamento padrão (recarregar a página)
    event.preventDefault();

    // Capturar valores dos campos
    const name    = document.getElementById('name').value.trim();
    const email   = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    // Validar todos os campos e registrar se há erros
    let hasError = false;

    if (name === '') {
      setFieldError('name', 'name-error', true);
      hasError = true;
    } else {
      setFieldError('name', 'name-error', false);
    }

    if (email === '' || !emailRegex.test(email)) {
      setFieldError('email', 'email-error', true);
      hasError = true;
    } else {
      setFieldError('email', 'email-error', false);
    }

    if (message === '') {
      setFieldError('message', 'message-error', true);
      hasError = true;
    } else {
      setFieldError('message', 'message-error', false);
    }

    // Se encontrou erros, mostrar aviso geral e interromper envio
    if (hasError) {
      feedback.textContent  = '⚠ Corrija os campos destacados antes de enviar.';
      feedback.className    = 'form-feedback error';
      return;
    }

    // Sem erros: desabilitar botão e simular processamento (1,5s)
    submitBtn.disabled    = true;
    submitBtn.textContent = 'Enviando...';
    feedback.className    = 'form-feedback';
    feedback.style.display = 'none';

    setTimeout(function () {
      // Exibir mensagem de sucesso
      feedback.textContent  = '✅ Mensagem enviada com sucesso! Em breve entrarei em contato.';
      feedback.className    = 'form-feedback success';
      feedback.style.display = 'block';

      // Limpar todos os campos do formulário
      form.reset();

      // Restaurar estilo dos campos
      ['name', 'email', 'message'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.style.borderColor = '';
      });

      // Reabilitar o botão de envio
      submitBtn.disabled    = false;
      submitBtn.textContent = 'Enviar mensagem →';
    }, 1500);
  });
}

/* ------------------------------------------------------------
   5. INICIALIZAÇÃO — executar tudo após o DOM estar pronto
   ------------------------------------------------------------ */
document.addEventListener('DOMContentLoaded', function () {
  initTheme();
  initMobileMenu();
  initFadeIn();
  initContactForm();
});
