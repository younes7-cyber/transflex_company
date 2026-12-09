const fs = require("fs");

const files = [
  "src/app/dashboard/assignments/page.js",
  "src/app/dashboard/layout.js",
  "src/app/dashboard/my-revenue/page.js",
  "src/app/dashboard/my-trips/page.js",
  "src/app/dashboard/my-vehicles/page.js",
  "src/app/dashboard/notifications/page.js",
  "src/app/dashboard/page.js",
  "src/app/dashboard/routes/page.js",
  "src/app/dashboard/settings/page.js",
  "src/app/dashboard/my-drivers/page.js",
];

const base = "/sessions/trusting-fervent-clarke9faee9/mnt/transflex_company/";

for (const f of files) {
  const fp = base + f;
  let content = fs.readFileSync(fp, "utf8");

  // Supprimer la déclaration isDark
  content = content.replace(/  const isDark = settings\.themeMode === "dark";\n/g, "");

  // Remplacer cardCls déclarations multi-lignes par valeur fixe
  content = content.replace(
    /  const cardCls = isDark\s*\n\s*\? "bg-dark-surface border-slate-800 text-white"\s*\n\s*:\s*"bg-white border-gray-100 text-foreground";\n/g,
    '  const cardCls = "bg-white border-gray-100 text-foreground";\n'
  );

  // Remplacer mutedCls
  content = content.replace(
    /  const mutedCls = isDark \? "text-slate-400" : "text-text-secondary";\n/g,
    '  const mutedCls = "text-text-secondary";\n'
  );

  // Remplacer les ternaires dans template literal: ${isDark ? "A" : "B"} -> ${B}
  content = content.replace(/\$\{isDark \? "([^"]*)" : "([^"]*)"\}/g, '${$2}');

  // Pattern inline sans template: isDark ? "A" : "B" -> "B"
  content = content.replace(/isDark \? "([^"]*)" : "([^"]*)"/g, '$2');

  // Remplacer bg-slate-800/60 border-slate-800
  content = content.replace(/bg-slate-800\/60 border-slate-800/g, 'bg-gray-50 border-gray-100');

  // Remplacer divide-slate-800
  content = content.replace(/divide-slate-800/g, 'divide-gray-100');

  // Remplacer hover:bg-slate-800/40
  content = content.replace(/hover:bg-slate-800\/40/g, 'hover:bg-gray-50/60');

  // Remplacer text-slate-400 par text-text-secondary
  content = content.replace(/text-slate-400/g, 'text-text-secondary');

  // Remplacer text-slate-300 par text-foreground
  content = content.replace(/text-slate-300/g, 'text-foreground');

  // Remplacer bg-slate-800 par bg-white
  content = content.replace(/bg-slate-800/g, 'bg-white');

  // Remplacer border-slate-800 par border-gray-100
  content = content.replace(/border-slate-800/g, 'border-gray-100');

  // Remplacer bg-dark-surface par bg-white
  content = content.replace(/bg-dark-surface/g, 'bg-white');

  // Remplacer bg-dark-navy par bg-white
  content = content.replace(/bg-dark-navy/g, 'bg-white');

  // Remplacer hover:bg-slate-800 text-slate-200 par hover:bg-gray-100 text-foreground
  content = content.replace(/hover:bg-slate-800 text-slate-200/g, 'hover:bg-gray-100 text-foreground');

  fs.writeFileSync(fp, content);
  console.log("OK:", f);
}
console.log("Done");
