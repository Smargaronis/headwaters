export function emailTemplate({ agentName, agentEmoji, accentColor, lightColor, body, ctaText, ctaUrl }) {
  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;1,400;1,500&display=swap" rel="stylesheet">
<style>
  body{margin:0;padding:0;background:#F4F8FB;font-family:Georgia,'Times New Roman',serif;}
  .wrap{max-width:560px;margin:0 auto;padding:28px 20px;}
  .header{display:flex;align-items:center;gap:12px;margin-bottom:24px;padding-bottom:18px;border-bottom:1px solid #C8E4EE;}
  .av{width:42px;height:42px;border-radius:50%;background:${lightColor};border:1.5px solid ${accentColor}66;display:flex;align-items:center;justify-content:center;font-size:19px;text-align:center;line-height:42px;}
  .name{font-size:17px;font-family:'Cormorant Garamond',Palatino,serif;font-style:italic;color:#1A2E3A;}
  .role{font-size:10px;color:#7A9AAA;margin-top:2px;}
  .logo{margin-left:auto;text-align:right;}
  .logo-text{font-size:14px;font-family:'Cormorant Garamond',Palatino,serif;font-style:italic;color:#2E6B8A;}
  .logo-sub{font-size:10px;color:#A8C4D0;}
  .body{font-size:14px;color:#1A2E3A;line-height:1.9;white-space:pre-wrap;background:#FFF;border:1px solid #C8E4EE;border-radius:14px;padding:22px 24px;margin-bottom:20px;}
  .cta{display:block;text-align:center;padding:13px 28px;background:#2E6B8A;color:#FFF;text-decoration:none;border-radius:24px;font-size:13px;font-family:'Cormorant Garamond',Palatino,serif;font-style:italic;letter-spacing:0.04em;margin:0 auto;width:fit-content;}
  .footer{margin-top:24px;padding-top:14px;border-top:1px solid #C8E4EE;font-size:11px;color:#A8C4D0;text-align:center;font-style:italic;}
  .footer a{color:#A8C4D0;}
</style></head>
<body><div class="wrap">
  <div class="header">
    <div class="av">${agentEmoji}</div>
    <div><div class="name">${agentName}</div><div class="role">${agentName==='Fern'?'Personal Coach':agentName==='Flint'?'Chief of Staff · Waste Less Shop':'Family Manager'}</div></div>
    <div class="logo"><div class="logo-text">Headwaters</div><div class="logo-sub">RiverRanch</div></div>
  </div>
  <div class="body">${body}</div>
  <a href="${ctaUrl}" class="cta">${ctaText}</a>
  <div class="footer">Where everything starts. · <a href="${ctaUrl}">Open Headwaters</a></div>
</div></body></html>`;
}
