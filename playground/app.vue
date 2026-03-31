<template>
  <div class="app">
    <header class="app-header">
      <div class="header-inner">
        <a href="/" class="logo">
          <span class="logo-icon">&#9632;</span>
          <span class="logo-text">Mainlayer Demo</span>
        </a>
        <nav class="nav">
          <NuxtLink to="/" class="nav-link">Home</NuxtLink>
          <NuxtLink to="/premium" class="nav-link nav-link--cta">Premium Content</NuxtLink>
        </nav>
      </div>
    </header>

    <main class="app-main">
      <NuxtPage />
    </main>

    <footer class="app-footer">
      <p>Powered by <a href="https://mainlayer.xyz" target="_blank" rel="noopener">Mainlayer</a> — payment infrastructure for the modern web.</p>
    </footer>
  </div>
</template>

<style>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, sans-serif;
  background: #f8f9fa;
  color: #1a1a1a;
  line-height: 1.6;
}

.app { display: flex; flex-direction: column; min-height: 100vh; }

.app-header {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  padding: 0 1.5rem;
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  max-width: 900px;
  margin: 0 auto;
  height: 60px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  text-decoration: none;
  font-weight: 700;
  font-size: 1.1rem;
  color: #1a1a1a;
}

.logo-icon { color: #6366f1; font-size: 1.25rem; }

.nav { display: flex; gap: 1rem; align-items: center; }

.nav-link {
  text-decoration: none;
  color: #6b7280;
  font-size: 0.9rem;
  font-weight: 500;
  padding: 0.375rem 0.75rem;
  border-radius: 6px;
  transition: background 0.15s, color 0.15s;
}

.nav-link:hover { background: #f3f4f6; color: #1a1a1a; }
.nav-link.router-link-active { color: #6366f1; }

.nav-link--cta {
  background: #6366f1;
  color: #fff !important;
}

.nav-link--cta:hover { background: #4f46e5; }

.app-main {
  flex: 1;
  max-width: 900px;
  width: 100%;
  margin: 0 auto;
  padding: 2.5rem 1.5rem;
}

.app-footer {
  text-align: center;
  padding: 1.5rem;
  font-size: 0.85rem;
  color: #9ca3af;
  border-top: 1px solid #e5e7eb;
}

.app-footer a { color: #6366f1; text-decoration: none; }
.app-footer a:hover { text-decoration: underline; }
</style>
