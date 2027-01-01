#!/usr/bin/env python3
"""Writes index.html. One entry per project; the page itself is in page.html."""
import hashlib
import html
import json
import pathlib
import re

# id, name, light colors, dark colors, (status en, pt), (what en, pt), tech, code
# the Linux ones, from the most complete to the simplest; then the family of Vrumbi; then the others
PROJECTS = [
    ("tuxkeys", "TuxKeys", "#c6d4ff #0f1f4d #14275a #ffffff #e08a00",
     "#14275a #f5f7fb #ffcb57 #14275a #ffcb57", ("Open source · Linux", "Código aberto · Linux"),
     ("A full on-screen keyboard for touch Linux. About 600 layouts, word suggestions in 42 languages with no internet, emoji, clipboard history, a touchpad with gestures, offline voice typing, logins filled in from the system keyring, and a gamepad on the screen that games see as a real controller (0.24 ms from touch to button). The interface speaks 81 languages.",
      "Teclado completo na tela para Linux com toque. Cerca de 600 layouts, sugestão de palavras em 42 idiomas sem internet, emojis, área de transferência, touchpad com gestos, ditado por voz sem internet, preenchimento de logins pelo cofre de senhas do sistema e um joystick na tela que os jogos reconhecem como controle de verdade (0,24 ms do toque ao botão). A interface fala 81 idiomas."),
     "Python · GTK 3 · Cairo · Wayland · XKB · uinput · libinput · Vosk · D-Bus · GitHub Actions", "tuxkeys"),
    ("tuxstyle", "TuxStyle", "#24104a #f7f1ff #ffd23f #1a1400 #ffd23f",
     "#24104a #f7f1ff #ffd23f #1a1400 #ffd23f", ("Open source · Linux · new", "Código aberto · Linux · novo"),
     ("The whole look of a Linux desktop in one program: 174 icon drawings painted in the colors you choose, windows, start menu, menus and bar, with borders, curves, sizes and places. On KDE Plasma windows move with 43 effects, from fire to portal. Each look is a mode with a name, and one button puts everything back. KDE Plasma, GNOME, Cinnamon, MATE, Budgie, Xfce and LXQt, in 18 languages. The program works inside its own page.",
      "O visual inteiro do Linux num programa só: 174 desenhos de ícone pintados nas cores que você escolher, janelas, menu iniciar, menus e barra, com bordas, curvas, tamanhos e posições. No KDE Plasma as janelas têm 43 efeitos, do fogo ao portal. Cada visual é um modo com nome, e um botão volta tudo como era. KDE Plasma, GNOME, Cinnamon, MATE, Budgie, Xfce e LXQt, em 18 idiomas. O programa funciona dentro da própria página dele."),
     "Python · GTK · WebKit · JavaScript · SVG · CSS · KWin · Aurorae · D-Bus · GSettings · GitHub Actions", "tuxstyle"),
    ("tuxvolt", "TuxVolt", "#d9c8ff #170b3a #170b3a #ffffff #c2410c",
     "#170b3a #f3f0fc #ffa02e #170b3a #ffa02e", ("Open source · Linux", "Código aberto · Linux"),
     ("A hardware control center for Linux, with the machine in 3D: its real parts, in the color of their temperature, and what the maker lets change. On a Lenovo Legion Go it draws the device itself, front and back, and controls the power limit (TDP), boost, fans, battery, the controllers (test, calibration and button changes) and the BIOS, by touch or with the controller, also in the game mode of Steam. Any other Linux PC gets its shape and its readings; ASUS machines, modes, fan curves and lights. 18 languages, automatic updates.",
      "Uma central de hardware para Linux, com a máquina em 3D: as peças reais, na cor da temperatura, e o que o fabricante deixa mudar. Num Lenovo Legion Go ele desenha o próprio aparelho, de frente e de costas, e controla o limite de potência (TDP), o reforço, as ventoinhas, a bateria, os controles (teste, calibração e troca de botões) e a BIOS, pelo toque ou pelo controle, também no modo game do Steam. Qualquer outro PC com Linux ganha o formato e as leituras dele; os ASUS, modos, curvas de ventoinha e luzes. 18 idiomas, atualização automática."),
     "Python · GTK · WebKit · WebGL · three.js · GLSL · sysfs · hwmon · D-Bus · InputPlumber · PowerStation · HID · GitHub Actions", "tuxvolt"),
    ("tuxfiles", "TuxFiles", "#bfe6ff #06283d #06283d #ffffff #0b7fc0",
     "#06283d #eef9ff #5cc4ff #06283d #5cc4ff", ("Open source · Linux · beta", "Código aberto · Linux · beta"),
     ("A file manager that is the same on every Linux. Tabs, two folders side by side, preview with the space bar, search inside the folders and inside the files, disks and network folders on one screen. Copies run in a line, with pause and undo, and nothing is written over without asking. Its look is adjusted in the program itself, or follows TuxStyle.",
      "Um gerenciador de arquivos igual em todo Linux. Abas, duas pastas lado a lado, prévia com a barra de espaço, busca nas subpastas e dentro dos arquivos, discos e pastas de rede numa tela só. As cópias entram numa fila, com pausa e desfazer, e nada é substituído sem perguntar. O visual se ajusta no próprio programa ou acompanha o TuxStyle."),
     "C++ · Qt 6 · QML · D-Bus · UDisks2 · SMB · SFTP", "tuxfiles"),
    ("tuxjoy", "TuxJoy", "#f5c9d4 #40152f #40152f #ffffff #d9432b",
     "#40152f #fbf3f0 #ff9270 #40152f #ff9270", ("Open source · Linux · beta", "Código aberto · Linux · beta"),
     ("The controllers of gaming handhelds on Linux: a live test on a drawing of the device, lights, vibration, gyroscope and calibration. It starts with the Legion Go.",
      "Os controles dos portáteis de jogos no Linux: teste ao vivo no desenho do aparelho, luzes, vibração, giroscópio e calibração. Começa pelo Legion Go."),
     "Python · hidraw · sysfs · polkit · JavaScript · SVG · WebKitGTK", "tuxjoy"),
    ("tuxgrid", "TuxGrid", "#c9f3ea #04292e #04292e #f3fffb #128a7a",
     "#04292e #f3fffb #2fe3c2 #04292e #2fe3c2", ("Open source · Linux · new", "Código aberto · Linux · novo"),
     ("Snap layouts for KDE Plasma: drag a window to the top of the screen, a panel with fourteen layouts comes down, the place under the pointer lights up and the window snaps into it. With the mouse or with a finger, on one monitor or several.",
      "Modelos de janelas para o KDE Plasma: arraste a janela ao topo, desce um painel com quatorze modelos, o lugar sob o ponteiro acende e a janela encaixa nele. Com o mouse ou com o dedo, em um monitor ou em vários."),
     "QML · JavaScript · KWin · KDE Plasma 6 · Wayland", "tuxgrid"),
    ("vrumbi", "Vrumbi", "#ffb391 #3a1303 #3a1303 #ffffff #f04e12",
     "#7d2707 #fff1e9 #ffa070 #3a1303 #ff7a3d", ("Android and Wear OS", "Android e Wear OS"),
     ("A GPS that keeps going when the internet stops: offline maps of 217 countries, routes calculated on the phone, 3D navigation with voice and lane guidance, truck mode and car diagnostics. Over 280 releases.",
      "O GPS que continua quando a internet acaba: mapas offline de 217 países, rotas calculadas no próprio celular, navegação 3D com voz e faixas, modo caminhão e diagnóstico do carro. Mais de 280 versões."),
     "JavaScript · Capacitor · Java · Kotlin · MapLibre GL · BRouter · Cloudflare Workers", "vrumbi"),
    ("vrumbi-clima", "Vrumbi Clima", "#b9dcf5 #0b2d52 #0b2d52 #ffffff #1f5c97",
     "#1a4d80 #ffffff #ffd25a #0b2d52 #ffd25a", ("Android · beta", "Android · beta"),
     ("The weather of Vrumbi in an app of its own, just 10 MB: the average of six models, animated rain radar, official warnings, Moon phases and widgets. 18 languages.", "O clima do Vrumbi num aplicativo só dele, de apenas 10 MB: média de seis modelos, radar de chuva animado, avisos oficiais, fases da Lua e widgets. 18 idiomas."),
     "JavaScript · Capacitor · Java · MapLibre GL", "vrumbi-clima"),
    ("vrumbi-treino", "Vrumbi Treino", "#ffbfae #4a120a #7d2114 #ffffff #b23a2a",
     "#8a2a1d #fff6ea #ffd23f #4a120a #ffd23f", ("Android · beta", "Android · beta"),
     ("The workouts of Vrumbi in an app of their own, just 8 MB: 45 activities with GPS, a running plan, heart rate, goals, health and widgets. 18 languages.", "Os treinos do Vrumbi num aplicativo só deles, de apenas 8 MB: 45 atividades com GPS, plano de corrida, batimentos, metas, saúde e widgets. 18 idiomas."),
     "JavaScript · Capacitor · Kotlin · Wear OS · Health Connect", "vrumbi-treino"),
    ("wakedrim", "Wakedrim", "#ffdf9e #2b1c4a #2b1c4a #ffffff #c94a1e",
     "#1b1d4c #f3ead6 #ffa552 #14163a #ffa552", ("Android and Wear OS · beta", "Android e Wear OS · beta"),
     ("An alarm clock that rings even after a restart, with alarm groups, widgets you can color and size as you like, and the real weather on the alarm screen. It also has a world clock, a stopwatch with laps, several timers at once and a watch app. 52 languages.",
      "Despertador que toca mesmo depois de reiniciar, com grupos de alarmes, widgets com cor e tamanho do seu jeito e o tempo de verdade na tela do alarme. Tem também relógio mundial, cronômetro com voltas, vários timers ao mesmo tempo e aplicativo para relógio. 52 idiomas."),
     "Kotlin Multiplatform · Compose · Wear OS", "wakedrim"),
    ("urnapad", "Urnapad", "#a9e3d3 #063e35 #07594c #ffffff #0c7c6b",
     "#0a5a4e #effaf6 #9be8d6 #06332c #9be8d6", ("Android · beta", "Android · beta"),
     ("Write down your votes in the order of the ballot. It recognizes the country of the user: 79 countries, 73 languages and six ways of voting, offline and with no data collection.",
      "Anote seus votos na ordem da urna. Reconhece o país de quem usa: 79 países, 73 idiomas e seis formas de votar, offline e sem coletar dados."),
     "JavaScript · Capacitor · Python", "urnapad"),
]


NO_SITE = ("tuxfiles",)   # for now, only the code
OPEN = ("tuxfiles", "tuxkeys", "tuxstyle", "tuxjoy", "tuxvolt", "urnapad", "tuxgrid")   # the code itself is public


def both(tag, pair, attributes=""):
    return f'<{tag}{attributes} data-pt="{html.escape(pair[1])}">{html.escape(pair[0])}</{tag}>'


NAMES = ("bg", "ink", "ac", "on", "hl")   # card, text, button, text of the button, highlight of the drawing


ART = '<svg class="scene-art" data-scene="{key}" viewBox="0 0 620 420" aria-hidden="true"></svg>'
FILM = '<video class="scene-art desk" poster="estilo.webp" width="930" height="640" muted loop playsinline preload="none" aria-hidden="true"></video>'


def project(entry):
    key, name, light, dark, status, what, tech, code = entry
    colors = "".join(f"--{n}:light-dark({a},{b});" for n, a, b in zip(NAMES, light.split(), dark.split()))
    site = f"https://ramosbiro.github.io/{key}/"
    links = "" if key in NO_SITE else f'<a class="go" href="{site}" data-site data-pt="Abrir o site">Open the website</a>'
    links += (f'<a{' class="go"' if key in NO_SITE else ""} href="https://github.com/ramosbiro/{code}" ' + ('data-pt="Código no GitHub">Code on GitHub</a>' if key in OPEN else 'data-pt="Versões no GitHub">Releases on GitHub</a>') if code else "")
    how = pathlib.Path("tech", key + ".json")   # how it is built: from the technical overview of each repository
    built = ""
    if how.exists():
        how = json.loads(how.read_text(encoding="utf-8"))
        tech = " · ".join(how["chips"])
        page = f"https://github.com/ramosbiro/{code}/blob/main/TECHNOLOGY.md"
        built = (f'<ul class="facts">{"".join(both("li", one) for one in how["facts"])}</ul>'
                 f'<details class="how"><summary data-pt="Como foi construído">How it is built</summary><ul>{"".join(both("li", one) for one in how["notes"])}</ul>'
                 f'<p><a href="{page}" data-doc data-pt="Análise técnica completa no GitHub">Full technical overview on GitHub</a></p></details>')
    chips = "".join(f"<li>{html.escape(t)}</li>" for t in tech.split(" · "))
    return f'''<article class="card" id="{key}" style="{colors}"><div class="face">
  <div class="words">
    <h2><img src="icones/{key}.svg" alt="" width="52" height="52"><span>{name}</span></h2>
    {both("p", status, ' class="status"')}
    {both("p", what, ' class="what"')}
    <h3 data-pt="Feito com">Made with</h3><ul class="tech">{chips}</ul>
    {built}
    <p class="links">{links}</p>
  </div>
  <div class="art">{FILM if key == "tuxstyle" else ART.format(key=key)}</div>
</div></article>'''


import selar
selar.pages()
with open("page.html", encoding="utf-8") as file:
    page = file.read()
# a new address for each change, so that nobody gets a new page with an old style
page = re.sub(r'(?<=")(style\.css|page\.js)(?=")', lambda m: m[1] + "?v=" + hashlib.sha256(b"".join(pathlib.Path(n).read_bytes() for n in ("style.css", "page.js", "scenes.js", "vrumbi.js", "animacao.js", "pilha.js", "palco.js"))).hexdigest()[:8], page)
with open("index.html", "w", encoding="utf-8") as file:
    file.write(page.replace("<!-- projects -->", "\n".join(map(project, PROJECTS)).replace('<article class="card" id="vrumbi-clima"', '<div class="pair"><article class="card" id="vrumbi-clima"').replace('<article class="card" id="wakedrim"', '</div><article class="card" id="wakedrim"')))
