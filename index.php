<?php
require_once __DIR__ . '/api/bootstrap.php';

$csrfToken = fv_csrf_token();
$isAuthenticated = fv_is_authenticated();
$dbError = '';
$profile = [
    'full_name' => 'Deepanshi',
    'profession' => 'Fashion Designing Student',
    'institution' => 'Government Polytechnic Bansdeeh Ballia',
    'batch' => '2024–2027',
    'platform_name' => 'The Fashion Desk',
    'tagline' => 'Design Beyond Imagination',
    'avatar_path' => '',
];

try {
    $db = fv_get_db();
    $row = $db->query('SELECT full_name, profession, institution, batch, platform_name, tagline, avatar_path FROM designer_profile WHERE id = 1')->fetch();
    if ($row) {
        $profile = array_merge($profile, $row);
    }
} catch (Throwable $e) {
    $dbError = 'Database connection unavailable. Please start Apache and MySQL in XAMPP Control Panel (or check setup.php).';
}

function fv_esc(string $s): string {
    return htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
}
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="fv-runtime" content="php">
  <meta name="fv-csrf" content="<?= fv_esc($csrfToken) ?>">
  <title>The Fashion Desk | <?= fv_esc($profile['full_name']) ?> — Digital Fashion Atelier</title>

  <link rel="stylesheet" href="assets/vendor/bootstrap/bootstrap.min.css">
  <link rel="stylesheet" href="assets/vendor/fonts/fonts.css">
  <link rel="stylesheet" href="assets/css/theme.css">
  <link rel="stylesheet" href="assets/css/studio.css">
  <script>window.__FV_AUTHENTICATED = <?= $isAuthenticated ? 'true' : 'false' ?>;</script>
</head>
<body>
  <canvas id="fv-workspace-bg-canvas" aria-hidden="true"></canvas>
  <a href="#fv-main" class="fv-skip-link">Skip to workspace content</a>

  <!-- =========================================================
       3D ANIMATED ATELIER GATE & WELCOME EXPERIENCE
       ========================================================= -->
  <section id="fv-landing" class="fv-landing-screen" aria-label="The Fashion Desk 3D Atelier">
    <canvas id="fv-landing-canvas" aria-hidden="true"></canvas>

    <!-- Graceful 2D Editorial Fallback if WebGL is unavailable -->
    <div id="fv-landing-fallback" class="fv-landing-fallback d-none" aria-hidden="true">
      <svg viewBox="0 0 420 520" width="380" height="470" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M210 40 C245 40 265 70 250 110 C285 135 305 190 280 255 C310 330 345 430 355 485 L65 485 C75 430 110 330 140 255 C115 190 135 135 170 110 C155 70 175 40 210 40 Z" stroke="#D4AF72" stroke-width="1.8" fill="#E8DCC8" fill-opacity="0.22"/>
        <ellipse cx="210" cy="245" rx="145" ry="40" stroke="#DDA7AC" stroke-width="1.2" stroke-dasharray="4 6"/>
      </svg>
    </div>

    <div class="fv-landing-content">
      <div id="fv-landing-card" class="fv-landing-card">
        <div class="fv-eyebrow">Private Digital Fashion Atelier</div>
        <h1 class="fv-landing-h1"><?= fv_esc($profile['platform_name'] ?: 'The Fashion Desk') ?></h1>
        <p class="fv-landing-tagline"><?= fv_esc($profile['tagline']) ?></p>

        <div class="fv-designer-badge">
          <div>
            <span>Designer</span>
            <strong><?= fv_esc($profile['full_name']) ?></strong>
          </div>
          <div>
            <span>Profession</span>
            <strong><?= fv_esc($profile['profession']) ?></strong>
          </div>
          <div>
            <span>Institution</span>
            <strong><?= fv_esc($profile['institution']) ?></strong>
          </div>
          <div>
            <span>Batch</span>
            <strong><?= fv_esc($profile['batch']) ?></strong>
          </div>
        </div>

        <p class="small fst-italic mb-3" style="color:#DDA7AC; font-family:var(--fv-font-serif); font-size:1.02rem;">
          Crafted for Deepanshi — a truly special person whose creativity deserves its own digital atelier.
        </p>

        <!-- 1. PASSWORD LOCK GATE (Shown first until unlocked) -->
        <div id="fv-lock-panel">
          <form id="fv-lock-form" class="vstack gap-3" autocomplete="off">
            <div>
              <label for="fv-lock-password" class="form-label text-light small text-uppercase" style="letter-spacing:0.1em;">
                <i data-lucide="lock" style="width:14px;height:14px;" class="me-1"></i>
                Enter Studio Passcode to Unlock
              </label>
              <div class="fv-lock-input-wrap">
                <input
                  type="password"
                  id="fv-lock-password"
                  name="password"
                  class="fv-lock-input"
                  placeholder="Enter atelier passcode"
                  required
                  autofocus
                >
                <button type="button" id="fv-lock-toggle-vis" class="fv-lock-toggle" aria-pressed="false" aria-label="Show or hide passcode">
                  <i data-lucide="eye" style="width:18px;height:18px;"></i>
                </button>
              </div>
              <div id="fv-lock-error" class="text-danger small mt-2 d-none" role="alert"></div>
            </div>

            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
              <button type="submit" class="fv-btn-champagne">
                <i data-lucide="key-round"></i>
                <span>Unlock The Fashion Desk</span>
              </button>
              <span class="small" style="color:rgba(212,175,114,0.85);">Designed &amp; Developed by AD</span>
            </div>
          </form>
        </div>

        <!-- 2. UNLOCKED WELCOME PANEL -->
        <div id="fv-welcome-panel" class="d-none">
          <p class="small mb-4" style="color:rgba(250,247,242,0.82);">
            Your personal atelier is unlocked. Step inside to illustrate over croquis, craft garment flats, manage textile swatches, and export technical packs &amp; lookbooks.
          </p>
          <div class="d-flex flex-wrap gap-2">
            <button type="button" id="fv-enter-workspace" class="fv-btn-champagne">
              <i data-lucide="arrow-right"></i>
              <span>Enter Studio Workspace</span>
            </button>
            <button type="button" id="fv-enter-illustration" class="fv-btn-glass">
              <i data-lucide="pen-tool"></i>
              <span>Illustration Studio</span>
            </button>
            <button type="button" id="fv-lock-from-welcome" class="fv-btn-glass" title="Lock Studio">
              <i data-lucide="lock"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Right 3D Atelier HUD Controls -->
      <div class="d-none d-md-flex fv-3d-hud">
        <div class="fv-badge fv-badge-gold" id="fv-3d-status-badge" style="background:rgba(24,21,18,0.8); color:#D4AF72; border-color:rgba(212,175,114,0.45);">
          Interactive 3D Couture Atelier
        </div>
        <div class="d-flex gap-1 flex-wrap justify-content-end">
          <button type="button" class="fv-cam-pill active" data-cam-preset="full">Full Silhouette</button>
          <button type="button" class="fv-cam-pill" data-cam-preset="bodice">Couture Bodice</button>
          <button type="button" class="fv-cam-pill" data-cam-preset="drape">Silk Drape</button>
        </div>
        <p class="small text-end mb-0" style="max-width:270px; color:rgba(250,247,242,0.68);">
          Drag horizontally to rotate the couture silhouette 360° or move your cursor for studio lighting parallax.
        </p>
      </div>
    </div>
  </section>

  <!-- =========================================================
       MAIN WORKSPACE SHELL (Hidden while locked)
       ========================================================= -->
  <div class="fv-app-shell <?= $isAuthenticated ? '' : 'd-none' ?>" id="fv-app-shell">
    <div id="fv-sidebar-backdrop" class="fv-sidebar-backdrop" aria-hidden="true"></div>

    <aside id="fv-sidebar" class="fv-sidebar" aria-label="Studio Modules">
      <div class="fv-sidebar-brand">
        <div class="d-flex align-items-center justify-content-between">
          <div>
            <div class="fv-brand-title" style="font-size:1.35rem; letter-spacing:0.04em;">The Fashion Desk</div>
            <div class="fv-brand-sub">Design Beyond Imagination</div>
          </div>
          <button type="button" id="fv-sidebar-close" class="btn btn-sm text-light d-lg-none" aria-label="Close navigation menu">
            <i data-lucide="x"></i>
          </button>
        </div>
      </div>

      <nav class="fv-nav-scroll" aria-label="Primary">
        <div class="fv-nav-group-label">Overview &amp; Research</div>
        <ul class="fv-nav-list">
          <li><button type="button" class="fv-nav-btn active" data-route="dashboard"><i data-lucide="layout-dashboard"></i><span>Dashboard</span></button></li>
          <li><button type="button" class="fv-nav-btn" data-route="trends"><i data-lucide="compass"></i><span>Trend Research</span></button></li>
        </ul>

        <div class="fv-nav-group-label">Design &amp; Textiles</div>
        <ul class="fv-nav-list">
          <li><button type="button" class="fv-nav-btn" data-route="illustrations"><i data-lucide="pen-tool"></i><span>Fashion Illustration Studio</span></button></li>
          <li><button type="button" class="fv-nav-btn" data-route="garments"><i data-lucide="shirt"></i><span>Garment Design Studio</span></button></li>
          <li><button type="button" class="fv-nav-btn" data-route="jewellery"><i data-lucide="gem"></i><span>Jewellery Design Studio</span></button></li>
          <li><button type="button" class="fv-nav-btn" data-route="fabrics"><i data-lucide="layers"></i><span>Fabric Library</span></button></li>
          <li><button type="button" class="fv-nav-btn" data-route="colors"><i data-lucide="palette"></i><span>Colour &amp; Pattern Studio</span></button></li>
        </ul>

        <div class="fv-nav-group-label">Technical &amp; Pattern</div>
        <ul class="fv-nav-list">
          <li><button type="button" class="fv-nav-btn" data-route="measurements"><i data-lucide="ruler"></i><span>Measurements</span></button></li>
          <li><button type="button" class="fv-nav-btn" data-route="patterns"><i data-lucide="scissors"></i><span>Pattern Making</span></button></li>
          <li><button type="button" class="fv-nav-btn" data-route="techpacks"><i data-lucide="file-spreadsheet"></i><span>Technical Pack Generator</span></button></li>
        </ul>

        <div class="fv-nav-group-label">Production &amp; Atelier</div>
        <ul class="fv-nav-list">
          <li><button type="button" class="fv-nav-btn" data-route="collections"><i data-lucide="folder-kanban"></i><span>Collection Manager</span></button></li>
          <li><button type="button" class="fv-nav-btn" data-route="costing"><i data-lucide="calculator"></i><span>Costing &amp; Budget</span></button></li>
          <li><button type="button" class="fv-nav-btn" data-route="production"><i data-lucide="clipboard-check"></i><span>Sampling &amp; Production</span></button></li>
          <li><button type="button" class="fv-nav-btn" data-route="clients"><i data-lucide="users"></i><span>Client &amp; Orders</span></button></li>
        </ul>

        <div class="fv-nav-group-label">Showcase &amp; System</div>
        <ul class="fv-nav-list">
          <li><button type="button" class="fv-nav-btn" data-route="portfolio"><i data-lucide="book-open"></i><span>Portfolio &amp; Lookbook</span></button></li>
          <li><button type="button" class="fv-nav-btn" data-route="settings"><i data-lucide="settings"></i><span>Settings</span></button></li>
        </ul>
      </nav>

      <div class="fv-sidebar-footer">
        <div class="fw-semibold" id="fv-sidebar-designer-name"><?= fv_esc($profile['full_name']) ?></div>
        <div class="fv-muted small text-truncate" title="<?= fv_esc($profile['institution']) ?>">
          <?= fv_esc($profile['institution']) ?>
        </div>
        <div class="fv-muted" style="font-size:0.72rem;">Batch <?= fv_esc($profile['batch']) ?></div>
        <div class="mt-2 pt-2 border-top" style="font-size:0.7rem; color:var(--fv-gold);">
          Designed &amp; Developed by <strong>AD</strong>
        </div>
      </div>
    </aside>

    <div class="fv-main-column">
      <header class="fv-topbar">
        <div class="d-flex align-items-center gap-2 flex-grow-1">
          <button type="button" id="fv-mobile-menu-btn" class="fv-btn-secondary fv-btn-sm d-lg-none" aria-label="Open navigation menu" aria-expanded="false" aria-controls="fv-sidebar">
            <i data-lucide="menu"></i>
          </button>

          <search class="fv-search-wrap">
            <i data-lucide="search" class="fv-search-icon"></i>
            <label for="fv-global-search" class="visually-hidden">Search across The Fashion Desk</label>
            <input type="search" id="fv-global-search" class="fv-search-input" placeholder="Search designs, fabrics, collections, clients..." autocomplete="off" spellcheck="false">
            <div id="fv-search-results" class="fv-search-dropdown d-none" role="listbox" aria-label="Search results"></div>
          </search>
        </div>

        <div class="d-flex align-items-center gap-2">
          <!-- Quick Create Menu -->
          <div class="dropdown">
            <button type="button" class="fv-btn-primary fv-btn-sm dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
              <i data-lucide="plus"></i>
              <span class="d-none d-sm-inline">Quick Create</span>
            </button>
            <ul class="dropdown-menu dropdown-menu-end">
              <li><button type="button" class="dropdown-item" data-quick="illustrations">New Fashion Illustration</button></li>
              <li><button type="button" class="dropdown-item" data-quick="garments">New Garment Design</button></li>
              <li><button type="button" class="dropdown-item" data-quick="jewellery">New Jewellery Design</button></li>
              <li><button type="button" class="dropdown-item" data-quick="collections">New Collection</button></li>
              <li><button type="button" class="dropdown-item" data-quick="techpacks">New Technical Pack</button></li>
              <li><button type="button" class="dropdown-item" data-quick="clients">New Client / Order</button></li>
              <li><button type="button" class="dropdown-item" data-quick="task">New Task / Deadline</button></li>
            </ul>
          </div>

          <!-- Notifications Dropdown -->
          <div class="dropdown">
            <button type="button" id="fv-notif-btn" class="fv-btn-secondary fv-btn-sm position-relative" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Studio notifications">
              <i data-lucide="bell"></i>
              <span id="fv-notif-count" class="badge rounded-pill ms-1" style="font-size:0.65rem; background:#D4AF72; color:#141210;">0</span>
            </button>
            <div class="dropdown-menu dropdown-menu-end p-0" style="width: 320px; max-height: 380px; overflow-y:auto;">
              <div class="px-3 py-2 border-bottom fw-semibold small d-flex justify-content-between">
                <span>Atelier Alerts</span>
                <span class="fv-muted" style="font-size:0.72rem;">Live DB</span>
              </div>
              <div id="fv-notif-list" class="list-group list-group-flush small">
                <div class="p-3 fv-muted">Loading alerts...</div>
              </div>
            </div>
          </div>

          <!-- Designer Profile Menu -->
          <div class="dropdown">
            <button type="button" class="fv-btn-secondary fv-btn-sm dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">
              <i data-lucide="user"></i>
              <span class="d-none d-md-inline" id="fv-topbar-designer-name"><?= fv_esc($profile['full_name']) ?></span>
            </button>
            <ul class="dropdown-menu dropdown-menu-end">
              <li class="px-3 py-2 border-bottom small">
                <div class="fw-semibold"><?= fv_esc($profile['full_name']) ?></div>
                <div class="fv-muted" style="font-size:0.75rem;"><?= fv_esc($profile['profession']) ?></div>
              </li>
              <li><button type="button" class="dropdown-item" data-route-jump="settings">Edit Profile &amp; Passcode</button></li>
              <li><button type="button" class="dropdown-item" data-route-jump="portfolio">View Portfolio &amp; Lookbook</button></li>
              <li><button type="button" class="dropdown-item" id="fv-reopen-3d-btn">View 3D Atelier Welcome</button></li>
              <li><hr class="dropdown-divider"></li>
              <li><button type="button" class="dropdown-item text-danger" id="fv-lock-studio-btn">Lock Studio</button></li>
            </ul>
          </div>
        </div>
      </header>

      <?php if ($dbError !== ''): ?>
      <div class="alert alert-warning m-3 mb-0 d-flex align-items-center justify-content-between" role="alert">
        <div>
          <strong>Database Connection Required:</strong> <?= fv_esc($dbError) ?>
        </div>
        <a href="setup.php" class="btn btn-sm btn-outline-dark">Run Diagnostics</a>
      </div>
      <?php endif; ?>

      <main id="fv-main" class="fv-content-area" tabindex="-1">
        <div class="py-5 text-center fv-muted">Initializing The Fashion Desk...</div>
      </main>
    </div>
  </div>

  <!-- Native Modal Dialog for Forms & Inspections -->
  <dialog id="fv-modal-dialog" class="fv-dialog" closedby="any" aria-labelledby="fv-modal-title">
    <div class="fv-card-header">
      <h1 id="fv-modal-title" class="fv-serif h4 mb-0">Studio Dialog</h1>
      <button type="button" class="btn-close btn-close-white" id="fv-modal-close-btn" aria-label="Close dialog"></button>
    </div>
    <div id="fv-modal-body" class="fv-card-body"></div>
  </dialog>

  <!-- Native Confirm Dialog for Destructive Actions -->
  <dialog id="fv-confirm-dialog" class="fv-dialog" style="max-width:440px;" aria-labelledby="fv-confirm-title">
    <div class="fv-card-header">
      <h1 id="fv-confirm-title" class="fv-serif h4 mb-0">Confirm Deletion</h1>
    </div>
    <div class="fv-card-body">
      <p id="fv-confirm-message" class="mb-4">Are you sure you want to delete this record? This action cannot be undone.</p>
      <form method="dialog" class="d-flex justify-content-end gap-2">
        <button type="submit" value="cancel" class="fv-btn-secondary" autofocus>Cancel</button>
        <button type="submit" value="confirm" class="btn btn-danger btn-sm px-3">Delete</button>
      </form>
    </div>
  </dialog>

  <!-- Accessible Toast Region -->
  <div id="fv-toast-region" class="fv-toast-region" role="region" aria-label="Notifications"></div>
  <div id="fv-live-announcer" class="visually-hidden" aria-live="polite"></div>

  <!-- Local Vendor Libraries -->
  <script src="assets/vendor/bootstrap/bootstrap.bundle.min.js"></script>
  <script src="assets/vendor/lucide/lucide.min.js"></script>
  <script src="assets/vendor/three/three.min.js"></script>
  <script src="assets/vendor/fabric/fabric.min.js"></script>
  <script src="assets/vendor/jspdf/jspdf.umd.min.js"></script>
  <script src="assets/vendor/jspdf/jspdf.plugin.autotable.min.js"></script>

  <!-- Application Core -->
  <script type="module" src="assets/js/landing3d.js"></script>
  <script type="module" src="assets/js/core/router.js"></script>
</body>
</html>
