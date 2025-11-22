// === version_updater.js ===
// 📌 Otomatis memperbarui CHANGELOG.md dan README.md saat versi baru dirilis

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const DOCS_DIR = path.join(__dirname, "docs");
const CHANGELOG_PATH = path.join(DOCS_DIR, "CHANGELOG.md");
const README_PATH = path.join(DOCS_DIR, "README.md");

// === 1️⃣ Baca versi terakhir dari CHANGELOG.md ===
function getCurrentVersion() {
  try {
    const changelog = fs.readFileSync(CHANGELOG_PATH, "utf8");
    const match = changelog.match(/## v([0-9.]+)/);
    return match ? match[1] : "0.00";
  } catch (err) {
    console.error("⚠️ Tidak dapat membaca CHANGELOG.md:", err.message);
    return "0.00";
  }
}

// === 2️⃣ Fungsi menulis ke CHANGELOG.md ===
function prependChangelog(newVersion, notes) {
  const date = new Date().toISOString().split("T")[0];
  const header = `## v${newVersion} – ${date}\n`;
  const entry = `${header}${notes.trim()}\n\n`;

  let oldData = "";
  try {
    oldData = fs.readFileSync(CHANGELOG_PATH, "utf8");
  } catch (err) {
    oldData = "# 🧾 CHANGELOG\n\n";
  }

  const newData = oldData.replace("# 🧾 CHANGELOG\n", `# 🧾 CHANGELOG\n\n${entry}`);
  fs.writeFileSync(CHANGELOG_PATH, newData, "utf8");
  console.log(`✅ CHANGELOG.md diperbarui → v${newVersion}`);
}

// === 3️⃣ Update versi di README.md ===
function updateReadmeVersion(newVersion) {
  try {
    let content = fs.readFileSync(README_PATH, "utf8");
    content = content.replace(/v[0-9.]+/g, `v${newVersion}`);
    fs.writeFileSync(README_PATH, content, "utf8");
    console.log(`🪄 README.md diperbarui → ${newVersion}`);
  } catch (err) {
    console.warn("⚠️ Tidak dapat memperbarui README.md:", err.message);
  }
}

// === 4️⃣ CLI Interaktif ===
async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ask = (q) => new Promise((res) => rl.question(q, res));

  const currentVersion = getCurrentVersion();
  console.log(`📘 Versi terakhir: ${currentVersion}`);
  const newVersion = await ask("🔢 Masukkan versi baru (contoh: 0.06): ");
  const notes = await ask("📝 Catatan perubahan (gunakan titik koma untuk baris baru): ");

  const formattedNotes =
    notes.split(";").map((n) => "- " + n.trim()).join("\n") || "- Perubahan tidak dijelaskan.";

  prependChangelog(newVersion, formattedNotes);
  updateReadmeVersion(newVersion);

  rl.close();
}

main();
