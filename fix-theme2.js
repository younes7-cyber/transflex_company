const fs = require("fs");

const files = [
  "src/app/dashboard/my-drivers/page.js",
  "src/app/dashboard/my-revenue/page.js",
  "src/app/dashboard/my-trips/page.js",
  "src/app/dashboard/my-vehicles/page.js",
  "src/app/dashboard/routes/page.js",
  "src/app/dashboard/settings/page.js",
  "src/app/dashboard/notifications/page.js",
  "src/app/dashboard/assignments/page.js",
  "src/app/dashboard/page.js",
  "src/app/dashboard/layout.js",
];

const base = "/sessions/trusting-fervent-clarke9faee9/mnt/transflex_company/";

for (const f of files) {
  const fp = base + f;
  let content = fs.readFileSync(fp, "utf8");

  // Remplacer les variables non-quotées dans template literal par des chaînes citées
  // Pattern: ${bg-gray-50 border-gray-100} -> ${"bg-gray-50 border-gray-100"}
  content = content.replace(/\$\{([a-zA-Z][a-zA-Z0-9-]*(?:\s+[a-zA-Z][a-zA-Z0-9-]*)+)\}/g, '${"$1"}');

  // Pattern: ${hover:bg-gray-50/60} -> ${"hover:bg-gray-50/60"}
  content = content.replace(/\$\{([a-zA-Z][a-zA-Z0-9-:/]+)\}/g, '${"$1"}');

  // Pattern inline (hors template): !bg-white text-foreground -> c'est cassé, le rendre simple
  content = content.replace(/!bg-white text-foreground/g, '"bg-white text-foreground"');

  // Settings page: corriger la condition ternaire cassée
  content = content.replace(
    /!\$ \{ \{\s*\n\s*!bg-white text-foreground\s*\n\s*\}/g,
    '"bg-white text-foreground"'
  );
  content = content.replace(
    /!\{\s*bg-white text-foreground\s*\}/g,
    '"bg-white text-foreground"'
  );

  // Plus robuste: chercher le pattern dans settings
  content = content.replace(
    /!\s*bg-white text-foreground/g,
    '"bg-white text-foreground"'
  );

  fs.writeFileSync(fp, content);
  console.log("OK:", f);
}
console.log("Done");
