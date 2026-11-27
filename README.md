# The Guardian Nymph — site de download

Site estático (HTML, CSS e JS, sem build) do jogo **The Guardian Nymph**, publicado com GitHub Pages.

- `index.html` — conteúdo (seções: jogo, destaques, deusas, criaturas, galeria, dificuldades, como jogar, controles, dúvidas, equipe)
- `css/estilo.css` — visual (cores no `:root`)
- `js/site.js` — botões de download, céu estrelado, pó de fada, revelar ao rolar, galeria com lightbox
- `img/` — capturas do jogo (tiradas sem interface) e o ícone

## Como o download funciona

O botão aponta para `https://github.com/<REPO>/releases/latest/download/TheGuardianNymph.exe` (a constante `REPO`
fica no topo de `js/site.js`). Para lançar uma versão nova:

1. No projeto do jogo, gere o build de release e o .exe único:
   `powershell -ExecutionPolicy Bypass -File Ferramentas/Lancador/empacotar.ps1 -Versao v0.7`
2. Crie uma Release **neste** repositório com o `TheGuardianNymph.exe` (mesmo nome) — o site passa a baixar a nova
   sozinho e mostra a versão e o tamanho pela API do GitHub.

## Ver localmente

```powershell
python -m http.server 8765
```
e abra http://localhost:8765.
