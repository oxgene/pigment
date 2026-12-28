let on = false; try { on = sessionStorage.getItem('sansmots') === '1'; } catch (e) {}
if (on) { const s = document.createElement('style'); s.textContent = '#info,#dit,#aide,#carte,#mot,#plt,#but span,#perte span,#hud>div:not([id])>span,#com,#obL,#obP,#derM{opacity:0!important}#act,#act *{color:transparent!important;text-shadow:none!important}'; document.head.append(s); }
