<template>
  <div class="auth-layout">
    <div class="auth-column">
      <header>
        <BrandLogo to="/login" />
      </header>
      <main class="auth-content"><slot /></main>
      <footer>Kambista Exchange · Aplicación de demostración</footer>
    </div>
    <AuthBrandPanel />
  </div>
</template>

<style scoped>
.auth-layout {
  min-height: 100svh;
  display: grid;
  background: var(--card);
  color: var(--ink);
}
.auth-column {
  display: grid;
  grid-template-rows: auto 1fr auto;
  padding: clamp(1.25rem, 4vw, 4.5rem);
}
.auth-content {
  place-self: center;
  width: min(100%, 25rem);
  padding: clamp(2.5rem, 7vh, 5rem) 0;
}
footer {
  color: var(--muted-text);
  font-size: 0.75rem;
}
@media (min-width: 56rem) {
  .auth-layout {
    grid-template-columns: 1fr 1fr;
    padding: 1rem;
  }
}
</style>
