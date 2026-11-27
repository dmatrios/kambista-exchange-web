<script setup lang="ts">
const notes = [
  { code: 'USD', symbol: '$', currency: 'Dólar estadounidense' },
  { code: 'PEN', symbol: 'S/', currency: 'Sol peruano' },
];
</script>

<template>
  <aside class="panel" aria-label="Cambio de divisas">
    <div class="notes" aria-hidden="true">
      <div v-for="note in notes" :key="note.code" class="note" :class="note.code">
        <span class="code">{{ note.code }}</span>
        <span class="seal">{{ note.symbol }}</span>
        <span class="currency">{{ note.currency }}</span>
      </div>
    </div>
    <div>
      <p class="headline">Cambia dólares<br />y soles.</p>
      <p class="description">
        Consulta el tipo de cambio antes de confirmar tu operación.
      </p>
    </div>
  </aside>
</template>

<style scoped>
.panel {
  display: none;
}
@media (min-width: 56rem) {
  .panel {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: clamp(2rem, 7vh, 6rem);
    border-radius: 1.5rem;
    padding: clamp(2rem, 4vw, 5rem);
    background: #102f42;
    color: white;
    container-type: inline-size;
  }
  .panel::before {
    content: '';
    position: absolute;
    z-index: -1;
    inset: 0;
    background: repeating-radial-gradient(
      ellipse at 118% -40%,
      transparent 0 16px,
      #ffffff0e 17px,
      transparent 18px 29px
    );
  }
  .notes {
    position: relative;
    width: min(100%, 34rem);
    aspect-ratio: 1.75;
    align-self: center;
  }
  .note {
    position: absolute;
    width: 65%;
    aspect-ratio: 1.85;
    overflow: hidden;
    border: 1px solid currentColor;
    border-radius: 0.62rem;
    box-shadow: 0 1.4rem 2rem -1rem #061821aa;
    background: var(--paper);
    color: var(--print);
    font-size: clamp(0.6rem, 2cqw, 0.84rem);
  }
  .note::before {
    content: '';
    position: absolute;
    inset: 5%;
    border: 1px solid currentColor;
    border-radius: 0.22rem;
    opacity: 0.6;
    background: repeating-radial-gradient(
      ellipse at 78% 45%,
      transparent 0 3px,
      var(--ink-line) 4px,
      transparent 5px 7px
    );
  }
  .USD {
    --paper: #d4e5f0;
    --print: #335672;
    --ink-line: #7499af;
    left: 4%;
    top: 6%;
    transform: rotate(-13deg);
  }
  .PEN {
    --paper: #bde8cf;
    --print: #214d44;
    --ink-line: #79a991;
    right: 4%;
    bottom: 6%;
    transform: rotate(9deg);
  }
  .code,
  .currency {
    position: absolute;
    left: 9%;
    padding: 0.1em 0.35em;
    background: var(--paper);
  }
  .code {
    top: 12%;
    font-weight: 700;
    letter-spacing: 0.15em;
  }
  .currency {
    bottom: 12%;
    font-weight: 600;
  }
  .seal {
    position: absolute;
    top: 17%;
    right: 12%;
    display: grid;
    place-items: center;
    height: 66%;
    aspect-ratio: 0.93;
    border: 3px double currentColor;
    border-radius: 50%;
    background: var(--paper);
    font:
      italic 4em Georgia,
      serif;
  }
  .headline {
    font-size: clamp(3rem, 8.8cqw, 5.4rem);
    font-weight: 550;
    line-height: 1.01;
    letter-spacing: -0.058em;
  }
  .description {
    max-width: 30ch;
    margin-top: 1rem;
    color: #c6d9e0;
    line-height: 1.55;
  }
}
</style>
