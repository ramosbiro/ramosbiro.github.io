#!/usr/bin/env python3
"""Writes index.html. One entry per project; the page itself is in page.html."""
import html

# id, name, background, ink, accent, (status en, pt), (what en, pt), tech, code
PROJECTS = [
    ("tuxkeys", "TuxKeys", "#14275a", "#f5f7fb", "#ffcb57", ("Open source · Linux", "Código aberto · Linux"),
     ("A full on-screen keyboard for touch Linux. About 600 layouts, word suggestions in 40 languages with no internet, emoji, clipboard history, a split mode for two thumbs and a game mode (0.27 ms from touch to key). The interface speaks 81 languages.",
      "Teclado completo na tela para Linux com toque. Cerca de 600 layouts, sugestão de palavras em 40 idiomas sem internet, emojis, área de transferência, modo dividido para os dois polegares e modo jogo (0,27 ms do toque à tecla). A interface fala 81 idiomas."),
     "Python · GTK 3 · Cairo · Wayland · XKB · uinput · D-Bus · GitHub Actions", "tuxkeys"),
    ("vrumbi", "Vrumbi", "#ff5a1f", "#1a0c05", "#1a0c05", ("Android and Wear OS", "Android e Wear OS"),
     ("A GPS that keeps going when the internet stops: offline maps of 217 countries, routes calculated on the phone, 3D navigation with voice and lane guidance, truck mode and car diagnostics. Over 280 releases.",
      "O GPS que continua quando a internet acaba: mapas offline de 217 países, rotas calculadas no próprio celular, navegação 3D com voz e faixas, modo caminhão e diagnóstico do carro. Mais de 280 versões."),
     "JavaScript · Capacitor · Java · Kotlin · MapLibre GL · BRouter · Cloudflare Workers", "vrumbi"),
    ("tuxgrip", "TuxGrip", "#40152f", "#fbf3f0", "#ff9270", ("Open source · Linux · beta", "Código aberto · Linux · beta"),
     ("The controllers of gaming handhelds on Linux: a live test on a drawing of the device, lights, vibration, gyroscope and calibration. It starts with the Legion Go.",
      "Os controles dos portáteis de jogos no Linux: teste ao vivo no desenho do aparelho, luzes, vibração, giroscópio e calibração. Começa pelo Legion Go."),
     "Python · hidraw · sysfs · polkit · JavaScript · SVG · WebKitGTK", "tuxgrip"),
    ("wakedrim", "Wakedrim", "#14163a", "#f3ead6", "#ffa552", ("Android and Wear OS · beta", "Android e Wear OS · beta"),
     ("An alarm clock that rings even after a restart, with alarm groups, widgets, the real weather on the alarm screen and a watch app. 52 languages.",
      "Despertador que toca mesmo depois de reiniciar, com grupos de alarmes, widgets, o tempo de verdade na tela do alarme e aplicativo para relógio. 52 idiomas."),
     "Kotlin Multiplatform · Compose · Wear OS", "wakedrim"),
    ("urnapad", "Urnapad", "#0c7c6b", "#ffffff", "#ffffff", ("Android · beta", "Android · beta"),
     ("Write down your votes in the order of the ballot. It recognizes the country of the user: 79 countries, 73 languages and six ways of voting, offline and with no data collection.",
      "Anote seus votos na ordem da urna. Reconhece o país de quem usa: 79 países, 73 idiomas e seis formas de votar, offline e sem coletar dados."),
     "JavaScript · Capacitor · Python", "urnapad"),
    ("tuxvolt", "TuxVolt", "#05262b", "#eef5f1", "#f0a35a", ("Open source · Linux · in development", "Código aberto · Linux · em desenvolvimento"),
     ("A control center for the hardware of any Linux PC: performance, fans, power and lighting, with one module for each brand.",
      "Central de controle do hardware de qualquer PC com Linux: desempenho, ventoinhas, energia e iluminação, com um módulo para cada marca."),
     "sysfs · hwmon · D-Bus", "tuxvolt"),
    ("vrumbi-clima", "Vrumbi Clima", "#1f5c97", "#ffffff", "#ffffff", ("Android · in preparation", "Android · em preparação"),
     ("The weather you can see: the average of six models, rain radar, official warnings and widgets.", "A previsão que você enxerga: média de seis modelos, radar de chuva, avisos oficiais e widgets."),
     "JavaScript · Capacitor · Java", None),
    ("vrumbi-treino", "Vrumbi Treino", "#b23a2a", "#fff6ea", "#ffd23f", ("Android and Wear OS · in preparation", "Android e Wear OS · em preparação"),
     ("Workouts with GPS, a running plan and the heart rate of the watch.", "Treinos com GPS, plano de corrida e os batimentos do relógio."),
     "JavaScript · Capacitor · Kotlin · Wear OS · Health Connect", None),
]


OPEN = ("tuxkeys", "tuxgrip", "tuxvolt", "urnapad")   # the code itself is public


def both(tag, pair, attributes=""):
    return f'<{tag}{attributes} data-pt="{html.escape(pair[1])}">{html.escape(pair[0])}</{tag}>'


def project(index, entry):
    key, name, background, ink, accent, status, what, tech, code = entry
    site = f"https://ramosbiro.github.io/{key}/"
    links = f'<a class="go" href="{site}" data-site data-pt="Abrir o site">Open the website</a>' + (f'<a href="https://github.com/ramosbiro/{code}" ' + ('data-pt="Código no GitHub">Code on GitHub</a>' if key in OPEN else 'data-pt="Versões no GitHub">Releases on GitHub</a>') if code else "")
    return f'''<article class="folder" id="{key}" style="--bg:{background};--ink:{ink};--ac:{accent};--i:{index}">
  <h2><a href="#{key}"><img src="icones/{key}.svg" alt="" width="30" height="30">{name}</a>{both("span", status)}</h2>
  <div class="inside">
    <div class="words">{both("p", what)}<p class="tech"><b data-pt="Feito com">Made with</b> {html.escape(tech)}</p><p class="links">{links}</p></div>
    <a class="shot" href="{site}" data-site tabindex="-1" aria-hidden="true"><img src="img/{key}-en.webp" data-img="img/{key}" width="1200" height="750" alt="" loading="{'eager' if index < 2 else 'lazy'}"></a>
  </div>
</article>'''


with open("page.html", encoding="utf-8") as file:
    page = file.read()
with open("index.html", "w", encoding="utf-8") as file:
    file.write(page.replace("<!-- projects -->", "\n".join(project(i, p) for i, p in enumerate(PROJECTS))))
