require("dotenv").config();
const app = require("./src/app");

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, (error) => {
  if (error) {
    console.error("❌ Server gagal berjalan:", error.message);
    process.exit(1);
  }
  console.log("====================================================");
  console.log("🚀 Mini Trello Server Berhasil Dijalankan!");
  console.log(`📱 Tautan Aplikasi: http://localhost:${PORT}`);
  console.log(
    `🔒 Kunci Rahasia Sesi Terbaca: ${process.env.SESSION_SECRET ? "✓ Aktif" : "✗ Default"}`,
  );
  console.log("====================================================");
});

process.on("SIGTERM", () => {
  console.log(
    "👋 Sinyal SIGTERM diterima. Menghentikan server secara berkala...",
  );
  server.close(() => {
    console.log("💥 Server dihentikan sepenuhnya dengan aman.");
  });
});
