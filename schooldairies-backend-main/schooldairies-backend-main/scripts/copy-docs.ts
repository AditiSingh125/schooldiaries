import fs from "node:fs";
import path from "node:path";

// Copy API Docs
const sourceDocs = path.resolve(process.cwd(), "src/docs");
const outputDocs = path.resolve(process.cwd(), "dist/src/docs");

fs.mkdirSync(outputDocs, { recursive: true });

if (fs.existsSync(sourceDocs)) {
  for (const file of fs.readdirSync(sourceDocs)) {
    if (file.endsWith(".yaml")) {
      fs.copyFileSync(
        path.join(sourceDocs, file),
        path.join(outputDocs, file),
      );
    }
  }
}

// Copy Views/Templates
const sourceViews = path.resolve(process.cwd(), "src/views");
const outputViews = path.resolve(process.cwd(), "dist/src/views");

if (fs.existsSync(sourceViews)) {
  fs.mkdirSync(outputViews, { recursive: true });
  for (const file of fs.readdirSync(sourceViews)) {
    if (file.endsWith(".ejs")) {
      fs.copyFileSync(
        path.join(sourceViews, file),
        path.join(outputViews, file),
      );
    }
  }
}

