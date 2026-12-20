// src/strings.js
import {accountChoice,onboardingText} from "./youtube-step.js";
var copy = { ...onboardingText,
  credits: "Credits|Cr\xE9ditos|Cr\xE9dits|Mitwirkende|\u5236\u4F5C\u4EBA\u5458|\u30AF\u30EC\u30B8\u30C3\u30C8|Cr\xE9ditos",
  welcome: "Welcome to CreatorOS|Te damos la bienvenida a CreatorOS|Bienvenue sur CreatorOS|Willkommen bei CreatorOS|\u6B22\u8FCE\u4F7F\u7528 CreatorOS|CreatorOS \u3078\u3088\u3046\u3053\u305D|Boas-vindas ao CreatorOS",
  intro: "Plan your next video, from the first idea to release day.|Planifica tu v\xEDdeo desde la idea hasta su estreno.|Pr\xE9parez votre vid\xE9o de l\u2019id\xE9e \xE0 la publication.|Plane dein Video von der Idee bis zur Ver\xF6ffentlichung.|\u4ECE\u6784\u601D\u5230\u53D1\u5E03\uFF0C\u89C4\u5212\u4F60\u7684\u4E0B\u4E00\u90E8\u89C6\u9891\u3002|\u4F01\u753B\u304B\u3089\u516C\u958B\u307E\u3067\u3001\u6B21\u306E\u52D5\u753B\u3092\u6E96\u5099\u3057\u307E\u3057\u3087\u3046\u3002|Planeje seu v\xEDdeo da ideia \xE0 publica\xE7\xE3o.",
  next: "Continue|Continuar|Continuer|Weiter|\u7EE7\u7EED|\u6B21\u3078|Continuar",
  back: "Back|Atr\xE1s|Retour|Zur\xFCck|\u8FD4\u56DE|\u623B\u308B|Voltar",
  skip: "Skip setup|Omitir configuraci\xF3n|Passer la configuration|\xDCberspringen|\u8DF3\u8FC7\u8BBE\u7F6E|\u8A2D\u5B9A\u3092\u30B9\u30AD\u30C3\u30D7|Pular configura\xE7\xE3o",
  name: "Display name (optional)|Nombre visible (opcional)|Nom affich\xE9 (facultatif)|Anzeigename (optional)|\u663E\u793A\u540D\u79F0\uFF08\u53EF\u9009\uFF09|\u8868\u793A\u540D\uFF08\u4EFB\u610F\uFF09|Nome de exibi\xE7\xE3o (opcional)",
  choose: "Where would you like to start?|\xBFPor d\xF3nde quieres empezar?|Par o\xF9 commencer ?|Wo m\xF6chtest du anfangen?|\u60F3\u4ECE\u54EA\u91CC\u5F00\u59CB\uFF1F|\u3069\u3053\u304B\u3089\u59CB\u3081\u307E\u3059\u304B\uFF1F|Por onde quer come\xE7ar?",
  demo: "Explore with sample data|Explorar con datos de ejemplo|Explorer les donn\xE9es de d\xE9monstration|Mit Beispieldaten erkunden|\u6D4F\u89C8\u793A\u4F8B\u6570\u636E|\u30B5\u30F3\u30D7\u30EB\u3067\u8A66\u3059|Explorar com dados de exemplo",
  local: "Drafts stay on this device. You can connect a channel later in Settings.|Los borradores se guardan aqu\xED. Conecta tu canal despu\xE9s en Ajustes.|Vos brouillons restent ici. Associez une cha\xEEne plus tard dans les param\xE8tres.|Entw\xFCrfe bleiben auf diesem Ger\xE4t. Verbinde deinen Kanal sp\xE4ter in den Einstellungen.|\u8349\u7A3F\u4FDD\u5B58\u5728\u6B64\u8BBE\u5907\u3002\u7A0D\u540E\u53EF\u5728\u8BBE\u7F6E\u4E2D\u8FDE\u63A5\u9891\u9053\u3002|\u4E0B\u66F8\u304D\u306F\u3053\u306E\u7AEF\u672B\u306B\u4FDD\u5B58\u3055\u308C\u307E\u3059\u3002\u5F8C\u3067\u8A2D\u5B9A\u304B\u3089\u63A5\u7D9A\u3067\u304D\u307E\u3059\u3002|Rascunhos ficam neste dispositivo. Conecte o canal depois em Configura\xE7\xF5es.",
  project: "Start a video project|Iniciar un proyecto|Cr\xE9er un projet vid\xE9o|Videoprojekt starten|\u521B\u5EFA\u89C6\u9891\u9879\u76EE|\u52D5\u753B\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u3092\u4F5C\u6210|Criar projeto de v\xEDdeo",
  setup: "Read-only access. A Google desktop OAuth client file is required on first setup.|Solo lectura. Necesitas un archivo de cliente OAuth de Google para escritorio.|Lecture seule. Un fichier client OAuth Google pour ordinateur est requis.|Nur Lesezugriff. Eine Google OAuth-Clientdatei f\xFCr Desktop ist erforderlich.|\u53EA\u8BFB\u8BBF\u95EE\u3002\u9996\u6B21\u8BBE\u7F6E\u9700\u8981 Google \u684C\u9762 OAuth \u5BA2\u6237\u7AEF\u6587\u4EF6\u3002|\u8AAD\u307F\u53D6\u308A\u5C02\u7528\u3067\u3059\u3002\u521D\u56DE\u306F Google \u306E\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7 OAuth \u30AF\u30E9\u30A4\u30A2\u30F3\u30C8\u30D5\u30A1\u30A4\u30EB\u304C\u5FC5\u8981\u3067\u3059\u3002|Somente leitura. Requer um arquivo de cliente OAuth do Google para computador.",
  replay: "Replay setup|Repetir configuraci\xF3n|Revoir la configuration|Einrichtung wiederholen|\u91CD\u65B0\u8BBE\u7F6E|\u521D\u671F\u8A2D\u5B9A\u3092\u518D\u8868\u793A|Refazer configura\xE7\xE3o",
  built: "Created by|Creado por|Cr\xE9\xE9 par|Entwickelt von|\u521B\u4F5C\u8005|\u5236\u4F5C\u8005|Criado por",
  tools: "Built with|Tecnolog\xEDas|Technologies|Technologien|\u4F7F\u7528\u7684\u6280\u672F|\u4F7F\u7528\u6280\u8853|Tecnologias",
  notices: "Licenses|Licencias|Licences|Lizenzen|\u8BB8\u53EF|\u30E9\u30A4\u30BB\u30F3\u30B9|Licen\xE7as",
  privacy: "Privacy|Privacidad|Confidentialit\xE9|Datenschutz|\u9690\u79C1|\u30D7\u30E9\u30A4\u30D0\u30B7\u30FC|Privacidade",
  issues: "Report an issue|Informar de un problema|Signaler un probl\xE8me|Problem melden|\u62A5\u544A\u95EE\u9898|\u554F\u984C\u3092\u5831\u544A|Relatar problema",
  updates: "Releases|Versiones|Versions|Versionen|\u53D1\u5E03\u7248\u672C|\u30EA\u30EA\u30FC\u30B9|Vers\xF5es",
  guide: "YouTube setup|Configurar YouTube|Configurer YouTube|YouTube einrichten|\u8BBE\u7F6E YouTube|YouTube \u306E\u8A2D\u5B9A|Configurar YouTube",
  terms: "YouTube Terms|T\xE9rminos de YouTube|Conditions YouTube|YouTube-Bedingungen|YouTube \u6761\u6B3E|YouTube \u5229\u7528\u898F\u7D04|Termos do YouTube",
  google: "Google Privacy|Privacidad de Google|Confidentialit\xE9 Google|Google-Datenschutz|Google \u9690\u79C1\u653F\u7B56|Google \u30D7\u30E9\u30A4\u30D0\u30B7\u30FC|Privacidade do Google"
};
var label = (lang, key) => copy[key].split("|")[{ es: 1, fr: 2, de: 3, zh: 4, ja: 5, pt: 6 }[lang.slice(0, 2)] || 0];

// src/release.jsx
var version = "1.5.1";
var existing = !!localStorage.getItem("creatoros.workspace.v1");
var completed = "creatoros.welcome.v1";
var open = (key) => window.youtube?.openSetup(key);
function createRelease(React, useWorkspace, languages, Dialogs) {
  const { useState, createContext, useContext } = React;
  const Replay = createContext(null);
  const title = (lang) => label(lang, "credits");
  function Nav() {
    const { data, go, page } = useWorkspace();
    const name = title(data.preferences.language);
    return React.createElement("button", { className: "nav-item", "aria-current": page === "Credits" ? "page" : void 0, "aria-label": name, title: name, onClick: () => go("Credits") }, React.createElement("svg", { width: "19", height: "19", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: "1.8", fill: "none", "aria-hidden": "true" }, React.createElement("circle", { cx: "12", cy: "12", r: "9" }), React.createElement("path", { d: "M12 11v6m0-10v2" })), React.createElement("span", null, name));
  }
  function Links({ keys }) {
    const { data } = useWorkspace();
    return React.createElement("div", { className: "cr-links" }, keys.map((k) => React.createElement("button", { key: k, className: "link", onClick: () => open(k) }, label(data.preferences.language, k), " ", React.createElement("span", { "aria-hidden": "true" }, "\u2197"))));
  }
  function Gate({ children }) {
    const [show, setShow] = useState(() => (!existing && !localStorage.getItem(completed)) || localStorage.getItem(completed)==="pending");
    React.useEffect(()=>{if(show&&!existing)localStorage.setItem(completed,"pending")},[show]);
    return React.createElement(Replay.Provider, { value: () => setShow(true) }, show ? React.createElement(Welcome, { close: () => {
      localStorage.setItem(completed, "1");
      setShow(false);
    } }) : children);
  }
  function Welcome({ close }) {
    const { data, t, update, go, youtube, openProject, connectChannel, locale } = useWorkspace();
    const [step, setStep] = useState(1);
    const [name, setName] = useState(existing || data.profile.name !== "Alex Morgan" ? data.profile.name : "");
    const prefs = data.preferences;
    const l = (k) => label(prefs.language, k);
    const change = (patch) => update({ preferences: { ...prefs, ...patch } });
    function finish(action) {
      if (name.trim() && name.trim() !== data.profile.name) update({ profile: { ...data.profile, name: name.trim(), ...!existing && data.profile.handle === "alexcreates" ? { handle: name.trim().replace(/\s+/g, "").replace(/^@/, "") || "creator" } : {} } });
      close();
      if (action === "project") {
        go("Video Projects");
        openProject();
      } else if (action === "youtube") {
        go("Settings");
        connectChannel();
      } else go("Dashboard");
    }
    return React.createElement("div", { className: "cr-onboard" }, React.createElement("div", { className: "drag cr-strip" }), React.createElement("div", { className: "cr-panel card" }, React.createElement("div", { className: "cr-art" }, React.createElement("div", { className: "cr-brand" }, React.createElement("img", { src: "./mark.svg", alt: "" }), "CreatorOS"), React.createElement("div", { className: "cr-orbit", "aria-hidden": "true" }, React.createElement("i", null), React.createElement("i", null), React.createElement("div", null, React.createElement("svg", { width: "92", height: "92", viewBox: "0 0 100 100" }, React.createElement("path", { fill: "white", d: "M36 22 Q30 19 30 27 V73 Q30 81 36 78 L76 54 Q83 50 76 46Z" })))), React.createElement("strong", null, l("intro")), React.createElement("small", null, "Windows \xA0 / \xA0 v", version)), React.createElement("div", { className: "cr-form" }, React.createElement("div", { className: "cr-steps" }, React.createElement("i", null), React.createElement("i", { className: step >= 2 ? "on" : "" }), React.createElement("i",{className:step===3?"on":""}), " ", step, " / 3"), React.createElement("h1", null, step===2 && youtube.channel && !youtube.needsLogin ? t("Connected") : l(step === 1 ? "welcome" : step===2?"signIn":"choose")), step === 1 ? React.createElement("form", { className: "form", onSubmit: (e) => {
      e.preventDefault();
      setStep(2);
    } }, React.createElement("label", null, l("name"), React.createElement("input", { className: "field", maxLength: 40, value: name, onChange: (e) => setName(e.target.value), placeholder: "Creator" })), React.createElement("label", null, t("Language"), React.createElement("select", { className: "field", value: prefs.language, onChange: (e) => change({ language: e.target.value }) }, Object.entries(languages).map(([v, text]) => React.createElement("option", { value: v, key: v }, text)))), React.createElement("div", { className: "cr-modes" }, ["Dark", "Light", "System"].map((mode) => React.createElement("button", { type: "button", key: mode, "aria-pressed": prefs.theme === mode.toLowerCase(), onClick: () => change({ theme: mode.toLowerCase() }) }, React.createElement("i", null), t(mode)))), React.createElement("small", { className: "muted" }, t("Location"), " \xB7 ", locale.zone.replaceAll("_", " ")), React.createElement("button", { className: "btn primary" }, l("next"), " \u2192"), React.createElement("button", { className: "link", type: "button", onClick: () => setStep(2) }, l("skipPreferences"))) :
      step===2 ? accountChoice(React,{youtube,connectChannel,t,l,setStep,Links,Dialogs}) :
      React.createElement(React.Fragment,null,
        React.createElement("p",{className:"muted"},l("offline")),
        React.createElement("button",{className:"btn primary",onClick:()=>finish("dashboard")},youtube.connected?t("Dashboard"):l("demo")," →"),
        React.createElement("button",{className:"btn",onClick:()=>finish("project")},"＋ ",l("project")),
        React.createElement("button",{className:"link",onClick:()=>setStep(2)},"← ",l("back"))))));
  }
  function Credits() {
    const { data } = useWorkspace();
    const replay = useContext(Replay);
    const l = (k) => label(data.preferences.language, k);
    return React.createElement("div", { className: "cr-about" }, React.createElement("h1", null, l("credits")), React.createElement("section", { className: "cr-hero" }, React.createElement("img", { src: "./mark.svg", alt: "" }), React.createElement("div", null, React.createElement("h2", null, "CreatorOS ", React.createElement("small", null, "v", version)), React.createElement("p", null, l("built"), " ", React.createElement("button", { onClick: () => open("author") }, "LiamardoR \u2197"))), React.createElement("button", { className: "btn", onClick: replay }, l("replay"))), React.createElement("div", { className: "cr-columns" }, React.createElement("section", { className: "card padded" }, React.createElement("h2", null, l("tools")), ["Electron \xB7 React \xB7 TypeScript", "Vite \xB7 Tailwind CSS", "Lucide \xB7 Recharts \xB7 Inter", "YouTube Data API \xB7 YouTube Analytics API"].map((text) => React.createElement("p", { key: text }, text)), React.createElement("button", { className: "link", onClick: () => open("notices") }, l("notices"), " \u2197")), React.createElement("section", { className: "card padded" }, React.createElement("h2", null, "GitHub"), React.createElement(Links, { keys: ["issues", "updates", "guide"] }), React.createElement("h2", null, l("privacy")), React.createElement("p", null, l("local")), React.createElement(Links, { keys: ["privacy", "terms", "google"] }))));
  }
  return { Nav, Credits, Gate, title };
}
export {
  createRelease
};
