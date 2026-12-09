# Portfólio · Bernardo Finkler

Site pessoal estático (HTML, CSS e JavaScript puros, sem build), com o protótipo do **DadoCerto** (Hackathon ESG Now 2026) em `/dadocerto/`.

## Estrutura

```
index.html          página única do portfólio
404.html            página de erro
css/style.css       estilos (identidade "Rubro-Negro": preto, vermelho e creme)
js/main.js          animações: loader, revelações ao rolar, parallax, marquee,
                    história do DadoCerto, rolagem horizontal dos hackathons,
                    linha do tempo, cursor e botões magnéticos
img/                fotos e capturas em WebP; og.jpg para prévias de link
dadocerto/          protótipo navegável do DadoCerto (arquivo único)
docs/               currículo em PDF
vercel.json         URLs limpas e cache
```

## Rodar localmente

```powershell
python -m http.server 5180
```

Abra `http://localhost:5180`.

## Acessibilidade e desempenho

- Respeita `prefers-reduced-motion`: sem animações, todo o conteúdo visível.
- Funciona sem JavaScript (classe `no-js`).
- Cursor personalizado só em mouse; no celular as fotos ganham cor ao entrar na tela.
- Imagens em WebP com `loading="lazy"` fora da primeira dobra.

## Deploy

Qualquer hospedagem estática serve. Na Vercel: importar o repositório com o preset **Other**, sem comando de build.
