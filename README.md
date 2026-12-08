# The Fashion Desk — Personal Digital Fashion Atelier

**Tagline:** *Design Beyond Imagination*  
**Designer:** Deepanshi *(Dedicated to a truly special person &amp; designer)*  
**Designed &amp; Developed by:** AD  
**Profession:** Fashion Designing Student  
**Institution:** Government Polytechnic Bansdeeh Ballia  
**Batch:** 2024–2027  

**The Fashion Desk** is a personal, editorial-grade digital fashion studio and atelier management workspace built inside `E:\AD` using **HTML5, CSS3, JavaScript (ES Modules), Bootstrap 5, Three.js, Fabric.js, jsPDF, PHP 8, and MariaDB/MySQL (XAMPP)**.

---

## Studio Access & Passcode

- Opening **The Fashion Desk** presents a full-screen 3D animated couture atelier lock gate.
- **Initial Studio Passcode:** `AD@1629`
- Verified server-side via PHP `password_verify()` and session locking (`api/auth.php`).
- You can change the passcode anytime inside **Settings → Studio Security & Passcode** or lock the workspace via **Profile Menu → Lock Studio**.

---

## Project Folder Structure (`E:\AD`)

- `index.php` — Main XAMPP/PHP entry (3D atelier lock & welcome + 16-module workspace shell)
- `index.html` — Static entry for Vercel hosting (`vercel.json` + `.vercelignore` + `assets/js/core/vercel-store.js` connected to free **Supabase Cloud PostgreSQL + Storage** via `fashion-desk-api` Edge Function)
- `setup.php` — Database & environment health check page
- `config/` — Server-side database configuration (`config.php`, `database.php`)
- `sql/fashionverse.sql` — Complete MySQL/MariaDB schema and clearly labeled sample starter records
- `api/` — PHP REST endpoints (`dashboard.php`, `profile.php`, `search.php`, `trends.php`, `illustrations.php`, `garments.php`, `fabrics.php`, `palettes.php`, `measurements.php`, `patterns.php`, `techpacks.php`, `collections.php`, `costing.php`, `production.php`, `clients.php`, `portfolio.php`, `backup.php`, `upload.php`)
- `assets/css/` — Editorial design system (`theme.css`, `studio.css`)
- `assets/js/` — 3D landing (`landing3d.js`), core helpers (`core/`), and lazy-loaded modules (`modules/`)
- `assets/vendor/` — Locally bundled Bootstrap 5.3.3, Three.js 0.160.0, Fabric.js 5.3.0, jsPDF 2.5.1 + AutoTable, Lucide Icons, and local fonts (no external CDN dependency)
- `uploads/` — Local uploaded moodboard images, fabric swatches, patterns, illustration thumbnails, and profile photo

---

## XAMPP Setup & Installation

1. **Install / Open XAMPP** (e.g., `C:\xampp\xampp-control.exe`).
2. **Start Apache & MySQL** in XAMPP Control Panel.
3. **Database Import (Two Options):**
   - **Automatic First-Run Setup:** If MySQL is running on `127.0.0.1:3306` with default XAMPP user `root` (empty password), visiting `index.php` or `setup.php` automatically creates `fashionverse_db` from `sql/fashionverse.sql`.
   - **Manual phpMyAdmin Import:**
     1. Open `http://localhost/phpmyadmin`
     2. Click **Import** → Choose `E:\AD\sql\fashionverse.sql` → Click **Go**.
4. **Configure Local URL in XAMPP Apache (Recommended):**
   - **Option A (Apache Alias in `C:\xampp\apache\conf\httpd.conf`):**
     ```apache
     Alias /fashionverse "E:/AD"
     <Directory "E:/AD">
         AllowOverride All
         Require all granted
     </Directory>
     ```
     Restart Apache and open: **`http://localhost/fashionverse/`**
   - **Option B (PHP Built-in Dev Server for quick local testing):**
     ```powershell
     C:\xampp\php\php.exe -S 127.0.0.1:8080 -t E:\AD
     ```
     Then open: **`http://127.0.0.1:8080/`**
5. **Verify Setup:** Open `http://localhost/fashionverse/setup.php` (or `http://127.0.0.1:8080/setup.php`) to verify PHP extensions, MariaDB connection, and writable `uploads/` permissions.

> **Custom Database Credentials:** Never edit frontend files. Create `E:\AD\config\config.local.php` and define `FV_DB_HOST`, `FV_DB_PORT`, `FV_DB_NAME`, `FV_DB_USER`, and `FV_DB_PASS`.

---

## Implemented Modules & Capabilities

1. **3D Atelier Welcome Experience** — Lightweight Three.js dress form, floating silk ribbon wave, warm studio lighting, mouse-responsive parallax, and automatic 2D SVG fallback when WebGL is unavailable.
2. **Dashboard** — Real database counts, recent garment flats, active collections, recent illustrations, interactive pending tasks & deadlines, activity feed, and quick-create shortcuts.
3. **Trend Research** — Categorized moodboards (`Bridal`, `Ethnic`, `Western`, `Casual`, `Formal`, `Streetwear`), local image uploads, URL references, research notes, and optional external reference links.
4. **Fashion Illustration Studio** — Interactive Fabric.js canvas with Pencil, Soft Brush, Marker, Stroke Eraser, Select, Pan, Text annotations, Image import, Zoom/Pan, Multi-layer manager (visibility, lock, add/delete), 5 paper backgrounds, 5 anatomical 9-head croquis templates (Female Front/Back/Runway, Male Front/Back), Save/Reopen in MySQL, and PNG/JPG/PDF export.
5. **Garment Design Studio** — Editable parametric SVG front & back technical flats across **Womenswear, Menswear & Boyswear, and Unisex** (26 categories including `Saree`, `Blouse`, `Lehenga`, `Kurti`, `Salwar Suit`, `Gown`, `Dresses`, `Skirts`, plus `Men's Kurta`, `Kurta Pajama`, `Sherwani`, `Nehru Jacket`, `Bandhgala`, `Formal Blazer`, `Pathani Suit`, `Dhoti Kurta`, `Men's Formal Shirt`, `Polo & Men's Tee`, `Formal Trousers`, `Denim & Cargo`, `Hoodie & Sweatshirt`, and unisex `Shirts`, `T-Shirts`, `Jeans`, `Jackets`, `Accessories`) with Menswear/Womenswear block switching, lapel/collar/pocket/slit detailing, fabric texture/motif overlays, version history, PNG export, and size-aware Tech Pack generation.
6. **3D Jewellery Design Studio** — Interactive Three.js 3D piece-by-piece Jewellery Workbench ("Kaarigar Studio") covering 18 categories across Neck (`Choker`, `Rani Haar`, `Mangalsutra`), Ear (`Jhumka`, `Chandbali`, `Studs & Drops`), Hand/Arm (`Kangan / Bangles`, `Bracelet`, `Haathphool`, `Finger Ring`, `Bajubandh`), Head/Hair (`Maang Tikka`, `Matha Patti`, `Hair Jooda Pin`), Face (`Nath`), Garment (`Brooch / Saree Pin`), Waist (`Kamarbandh`), and Foot (`Payal`). Features user-controlled 360° drag rotation, toggleable velvet display bust/stand, 14 distinct 3D elements (`Moti Pearl`, `Solitaire Gem`, `Marquise Leaf`, `Baguette/Square`, `Kundan Polki`, `Meenakari Plaque`, `Filigree Bead`, `Temple Coin`, `Chand Crescent`, `Jhumka Dome`, `Teardrop Charm`, `Ghungroo Cluster`, `Latkan Tassel`, `Black Onyx`), raycast click-to-edit per element, symmetry mirroring, PNG export, and Jewellery Spec PDF.
6. **Fabric Library** — Searchable textile archive with 10 `[Sample]` starter fabrics + custom addition, swatch uploads, composition, width, GSM, supplier info, price/metre, and stock levels.
7. **Colour & Pattern Studio** — HEX/RGB/HSL colour picker, Analogous/Complementary/Triadic/Monochrome harmony generator, saved palettes, motif/pattern library, custom pattern upload, and live garment colourway previewer.
8. **Measurements** — Standard XS–XL `[Sample]` charts + custom profiles, `in`/`cm` unit toggle, and dynamic custom measurement fields.
9. **Pattern Making** — Pattern-piece records, seam allowances, size grading increment tables, and revision history linked to measurement charts.
10. **Technical Pack Generator** — Style number, front/back technical views, fabric/colour specs, construction & stitching notes, dynamic Bill of Materials (BOM), XS–XL size spec matrix, and downloadable **Tech Pack PDF**.
11. **Collection Manager** — Collections, seasons, statuses, moodboard notes, linked designs/illustrations, and collection history.
12. **Costing & Budget** — Live calculations for fabric cost, stitching, embroidery, labour, accessories, packaging, overheads, total production cost, selling price, net profit, profit margin %, and **Costing PDF** export.
13. **Sampling & Production** — Sample stage tracking (`Proto`, `Fit`, `PP Sample`, `Size Set`, `Production`), tailor records, fitting feedback, revision notes, interactive QC checklist, and progress bars.
14. **Client & Orders** — Client profiles, linked measurements, custom order tracking, advance/balance payment calculations, and **Invoice PDF** export.
15. **Portfolio & Lookbook** — Select saved illustrations and garment flats, arrange pages, include Deepanshi's editable designer profile, export individual pages as **PNG**, and generate **Lookbook PDF**.
16. **Settings & Backup** — Editable designer profile (photo, bio, contact, awards left blank for Deepanshi to enter), full workspace JSON export & import, uploaded file manager, and XAMPP MySQL backup instructions.

---

## Known Limitations

- **Pattern Making:** Manages structured pattern-piece inventories, seam allowances, grading increments, and revision notes; it is **not** an automated 2D/3D CAD block-drafting or DXF plotter engine.
- **Trend Research:** External links open third-party fashion websites in a new tab; the application does not scrape live external trend feeds.
- **Garment Design Studio Flats:** Uses parametric SVG flat templates across 13 garment categories rather than freeform CAD draping simulation; use **Fashion Illustration Studio** for freehand custom garment rendering.
- **Single-Designer Access:** Designed for Deepanshi's local single-user XAMPP workstation without multi-user login accounts.
