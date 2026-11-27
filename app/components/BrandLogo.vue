<script setup lang="ts">
defineProps<{ to: string }>();
</script>

<template>
  <NuxtLink :to="to" class="brand" aria-label="Kambista, inicio">
    <span class="monogram" aria-hidden="true" />
    <span>kambista</span>
  </NuxtLink>
</template>

<style scoped>
.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.52rem;
  width: fit-content;
  color: var(--brand-950);
  font-size: 1.4rem;
  font-weight: 750;
  letter-spacing: -0.065em;
  line-height: 1;
}
.monogram {
  position: relative;
  width: 1.7rem;
  height: 1.8rem;
  border-left: 0.43rem solid currentColor;
}
.monogram::before,
.monogram::after {
  content: '';
  position: absolute;
  inset: 0;
}
.monogram::before {
  background: var(--positive-700);
  clip-path: polygon(0 44%, 58% 0, 100% 0, 22% 60%, 0 60%);
}
.monogram::after {
  background: currentColor;
  clip-path: polygon(0 45%, 28% 45%, 100% 100%, 52% 100%, 0 60%);
}
</style>
