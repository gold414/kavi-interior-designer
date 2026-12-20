import fs from "node:fs";
import path from "node:path";
import https from "node:https";

const IMAGES = [
  // Hero Image
  {
    url: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80",
    dest: "public/images/hero-interior.jpg",
  },
  // Project Portfolio Images
  {
    url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80",
    dest: "public/images/projects/chennai-kitchen-1.webp",
  },
  {
    url: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=800&q=80",
    dest: "public/images/projects/chennai-kitchen-before.webp",
  },
  {
    url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80",
    dest: "public/images/projects/chennai-kitchen-after.webp",
  },
  {
    url: "https://images.unsplash.com/photo-1588854337236-6889d631faa8?w=800&q=80",
    dest: "public/images/projects/chennai-kitchen-pantry.webp",
  },
  {
    url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80",
    dest: "public/images/projects/cbe-wardrobe-1.webp",
  },
  {
    url: "https://images.unsplash.com/photo-1558997519-83ea9252def8?w=800&q=80",
    dest: "public/images/projects/cbe-wardrobe-inside.webp",
  },
  {
    url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    dest: "public/images/projects/madurai-ceiling-1.webp",
  },
  {
    url: "https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=800&q=80",
    dest: "public/images/projects/salem-tvunit-1.webp",
  },
  {
    url: "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800&q=80",
    dest: "public/images/projects/trichy-retail-1.webp",
  },
  {
    url: "https://images.unsplash.com/photo-1616046229478-9901c5536a45?w=800&q=80",
    dest: "public/images/projects/erode-turnkey-1.webp",
  },
  // Service Covers
  {
    url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&q=80",
    dest: "public/images/services/modular-kitchen.jpg",
  },
  {
    url: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=80",
    dest: "public/images/services/wardrobes.jpg",
  },
  {
    url: "https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=800&q=80",
    dest: "public/images/services/tv-units.jpg",
  },
  {
    url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    dest: "public/images/services/false-ceilings.jpg",
  },
  {
    url: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&q=80",
    dest: "public/images/services/residential-interiors.jpg",
  },
  {
    url: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80",
    dest: "public/images/services/commercial-interiors.jpg",
  },
  {
    url: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=800&q=80",
    dest: "public/images/services/painting.jpg",
  },
];

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const fullDest = path.resolve(dest);
    fs.mkdirSync(path.dirname(fullDest), { recursive: true });
    const file = fs.createWriteStream(fullDest);

    function fetchUrl(currentUrl) {
      https.get(currentUrl, (response) => {
        if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
          fetchUrl(response.headers.location);
          return;
        }
        if (response.statusCode !== 200) {
          file.close();
          fs.unlinkSync(fullDest);
          reject(new Error(`Failed to download ${url}: Status ${response.statusCode}`));
          return;
        }
        response.pipe(file);
        file.on("finish", () => {
          file.close(() => resolve(dest));
        });
      }).on("error", (err) => {
        file.close();
        if (fs.existsSync(fullDest)) fs.unlinkSync(fullDest);
        reject(err);
      });
    }

    fetchUrl(url);
  });
}

async function run() {
  console.log(`Starting download of ${IMAGES.length} high-quality interior images...`);
  for (const item of IMAGES) {
    try {
      await downloadFile(item.url, item.dest);
      console.log(`✓ Downloaded: ${item.dest}`);
    } catch (err) {
      console.error(`✗ Error downloading ${item.dest}:`, err.message);
    }
  }
  console.log("Download process complete!");
}

run();
