const secaoLogin = document.getElementById("form-login");
const secaoCadastro = document.getElementById("form-cadastro");
const loginForm = secaoLogin ? secaoLogin.querySelector("form") : null;
const cadastroForm = secaoCadastro ? secaoCadastro.querySelector("form") : null;
const btnIrCadastro = document.getElementById("ir-para-cadastro");
const btnIrLogin = document.getElementById("ir-para-login");

function mostrarTela(modo) {
  if (!secaoLogin || !secaoCadastro) return;

  if (modo === "cadastro") {
    secaoCadastro.style.display = "block";
    secaoLogin.style.display = "none";
  } else {
    secaoLogin.style.display = "block";
    secaoCadastro.style.display = "none";
  }
}

const params = new URLSearchParams(window.location.search);
mostrarTela(params.get("modo"));

if (btnIrCadastro) {
  btnIrCadastro.addEventListener("click", () => mostrarTela("cadastro"));
}

if (btnIrLogin) {
  btnIrLogin.addEventListener("click", () => mostrarTela("login"));
}

if (cadastroForm) {
  cadastroForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const nome = document.getElementById("form-cadastro-texto").value.trim();
    const email = document.getElementById("form-cadastro-email").value.trim().toLowerCase();
    const senha = document.getElementById("form-cadastro-senha").value;

    const usuarios = JSON.parse(localStorage.getItem("escutify_usuarios")) || [];
    const jaExiste = usuarios.some((u) => u.email === email);

    if (jaExiste) {
      alert("Já existe uma conta com esse e-mail.");
      return;
    }

    usuarios.push({ nome, email, senha });
    localStorage.setItem("escutify_usuarios", JSON.stringify(usuarios));

    cadastroForm.reset();
    mostrarTela("login");
    alert("Conta criada! Agora faça login.");
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document.getElementById("form-login-email").value.trim().toLowerCase();
    const senha = document.getElementById("form-login-senha").value;

    const usuarios = JSON.parse(localStorage.getItem("escutify_usuarios")) || [];
    const usuarioValido = usuarios.find(
      (u) => u.email === email && u.senha === senha
    );

    if (!usuarioValido) {
      alert("E-mail ou senha inválidos.");
      return;
    }

    localStorage.setItem(
      "escutify_usuario_logado",
      JSON.stringify({
        nome: usuarioValido.nome,
        email: usuarioValido.email
      })
    );

    window.location.href = "index.html";
  });
}