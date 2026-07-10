#!/usr/bin/env node
/* ============================================================
   generate-config.js – Secure Config Generator
   ============================================================
   Prompts for deployment values and writes config.js.

   Usage:
     node generate-config.js

   Or pass via environment:
     SUPABASE_URL=... SUPABASE_ANON_KEY=... ADMIN_PIN=... \
       FACEBOOK_URL=... TIKTOK_URL=... INSTAGRAM_URL=... \
       node generate-config.js
   ============================================================ */

const fs   = require('fs');
const path = require('path');
const rl   = require('readline').createInterface({
  input:  process.stdin,
  output: process.stdout,
});

const TARGET = path.join(__dirname, 'config.js');

function ask(prompt, fallback) {
  return new Promise((res) => {
    rl.question(prompt, (a) => res(a.trim() || fallback));
  });
}

async function main() {
  console.log('\n==========================================');
  console.log('  Pancho – config.js Generator');
  console.log('==========================================\n');
  console.log('Press Enter to keep the default value.\n');

  const v = {
    URL:       process.env.SUPABASE_URL       || await ask('  Supabase URL         : ', 'YOUR_SUPABASE_URL'),
    KEY:       process.env.SUPABASE_ANON_KEY  || await ask('  Supabase Anon Key    : ', 'YOUR_SUPABASE_ANON_KEY'),
    IMGBB:     process.env.IMGBB_API_KEY      || await ask('  ImgBB API Key        : ', 'YOUR_IMGBB_API_KEY_HERE'),
    PIN:       process.env.ADMIN_PIN          || await ask('  Admin PIN            : ', '1234'),
    NAME:      process.env.RESTAURANT_NAME    || await ask('  Restaurant Name      : ', 'Pancho'),
    FB:        process.env.FACEBOOK_URL       || await ask('  Facebook URL         : ', 'https://facebook.com/pancho.food'),
    TK:        process.env.TIKTOK_URL         || await ask('  TikTok URL           : ', 'https://tiktok.com/@pancho.food'),
    IG:        process.env.INSTAGRAM_URL      || await ask('  Instagram URL        : ', 'https://instagram.com/pancho.food'),
  };

  rl.close();

  const js = `/* ============================================================
   config.js – Auto-generated (${new Date().toISOString()})
   ============================================================ */

const CONFIG = {
  SUPABASE_URL:      '${v.URL}',
  SUPABASE_ANON_KEY: '${v.KEY}',
  IMGBB_API_KEY:     '${v.IMGBB}',
  ADMIN_PIN:         '${v.PIN}',
  RESTAURANT_NAME:   '${v.NAME}',
  RESTAURANT_LOGO:   'images/logo1.jpg',
  CURRENCY:          'DA',
  SOCIAL_LINKS: {
    facebook:  '${v.FB}',
    tiktok:    '${v.TK}',
    instagram: '${v.IG}',
  },
  DEFAULT_LANG: 'fr',
  DEMO_CATEGORIES: [],
  DEMO_MEALS: [],
};

Object.freeze(CONFIG);
Object.freeze(CONFIG.SOCIAL_LINKS);
`;

  fs.writeFileSync(TARGET, js, 'utf-8');
  console.log(`\n  Written to: ${TARGET}\n`);
}

main().catch((e) => { console.error('  Error:', e.message); process.exit(1); });
