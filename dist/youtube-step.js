// Text order matches the language picker. Both English variants share a column.
export const onboardingText = {
  signIn: 'Connect your YouTube channel|Conecta tu canal de YouTube|Associez votre chaîne YouTube|Verbinde deinen YouTube-Kanal|连接你的 YouTube 频道|YouTube チャンネルを接続|Conecte seu canal do YouTube',
  explain: 'Sign in with Google to see your real subscribers, views, watch time and uploads. CreatorOS only reads your channel data.|Inicia sesión con Google para ver tus suscriptores, vistas, horas de reproducción y vídeos reales. El acceso es de solo lectura.|Connectez-vous avec Google pour voir vos abonnés, vues, heures de visionnage et vidéos. Accès en lecture seule.|Melde dich mit Google an, um deine Abos, Aufrufe, Wiedergabezeit und Uploads zu sehen. CreatorOS hat nur Lesezugriff.|使用 Google 登录以查看实际订阅人数、观看次数、观看时长和上传视频。CreatorOS 仅有读取权限。|Google でログインすると、実際の登録者数、視聴回数、総再生時間、投稿動画を確認できます。アクセスは読み取り専用です。|Entre com o Google para ver seus inscritos, visualizações, tempo de exibição e vídeos reais. O acesso é somente leitura.',
  demoTitle: 'Skipping uses a demo account|Si omites este paso, usarás una cuenta de demostración|Ignorer cette étape active un compte de démonstration|Überspringen aktiviert ein Demokonto|跳过后将使用演示账号|スキップするとデモアカウントを使用します|Ao pular, você usará uma conta de demonstração',
  demoWarning: 'All channel stats and uploads will be fictional. No real YouTube data will appear until you connect in Settings.|Todas las estadísticas y los vídeos serán ficticios. Conecta YouTube en Ajustes para ver tus datos reales.|Les statistiques et vidéos seront fictives. Associez YouTube dans les paramètres pour voir vos données réelles.|Alle Kanalzahlen und Videos sind fiktiv. Echte Daten siehst du erst, wenn du YouTube in den Einstellungen verbindest.|所有频道统计和视频都是虚构的。请在设置中连接 YouTube 以查看真实数据。|チャンネルの統計と動画はすべて架空です。設定で YouTube を接続するまで実際のデータは表示されません。|As estatísticas e os vídeos serão fictícios. Conecte o YouTube nas configurações para ver os dados reais.',
  skipYoutube: 'Skip and use demo account|Omitir y usar la cuenta de demostración|Ignorer et utiliser le compte démo|Überspringen und Demo nutzen|跳过并使用演示账号|スキップしてデモを使用|Pular e usar conta de demonstração',
  client: 'First connection requires a Google desktop OAuth client file.|Se requiere un archivo de cliente OAuth de escritorio de Google.|Un fichier client OAuth Google pour ordinateur est requis.|Für die erste Verbindung ist eine Google OAuth-Desktop-Clientdatei erforderlich.|首次连接需要 Google 桌面 OAuth 客户端文件。|初回は Google のデスクトップ OAuth クライアントファイルが必要です。|A primeira conexão requer um arquivo de cliente OAuth do Google para computador.',
  skipPreferences:'Skip preferences|Omitir preferencias|Ignorer les préférences|Einstellungen überspringen|跳过偏好设置|環境設定をスキップ|Pular preferências',
  offline:'Your projects and drafts are saved on this device.|Tus proyectos y borradores se guardan aquí.|Vos projets et brouillons sont enregistrés sur cet appareil.|Deine Projekte und Entwürfe bleiben auf diesem Gerät.|项目和草稿保存在此设备上。|プロジェクトと下書きはこの端末に保存されます。|Seus projetos e rascunhos ficam neste dispositivo.'
}

export function accountChoice(React, {youtube, connectChannel, t, l, setStep, Links, Dialogs}) {
  const h = React.createElement
  const connected = youtube.channel && !youtube.needsLogin
  const next = () => setStep(3)
  return h(React.Fragment, null,
    h(Dialogs),
    connected
      ? h('strong', {className:'yt-connected'}, '✓ ', youtube.channel.title)
      : h('p', {className:'muted'}, l('explain')),
    !connected && !youtube.configured && h('small', {className:'muted'}, l('client')),
    h('button', {className:'btn primary', disabled:!!youtube.busy,
      onClick:connected ? next : () => connectChannel()},
      connected ? l('next')+' →' : t('Sign in with Google')+' ↗'),
    !youtube.connected && !connected && h('section', {className:'yt-demo'},
      h('strong', {id:'demo-heading'}, l('demoTitle')),
      h('p', {id:'demo-warning'}, l('demoWarning')),
      h('button', {className:'btn', disabled:!!youtube.busy,
        'aria-describedby':'demo-heading demo-warning', onClick:next}, l('skipYoutube'))),
    youtube.connected && !connected && h('button',{className:'btn',onClick:next}, t('Dashboard')),
    h(Links, {keys:['guide','privacy','terms','google']}),
    h('button', {className:'link', onClick:()=>setStep(1)}, '← '+l('back')))
}
