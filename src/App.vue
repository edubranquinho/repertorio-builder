<script setup lang="ts">
import { ref } from 'vue';
import RepertoireBuilder from './components/RepertoireBuilder.vue';
import RepertoireTrainer from './components/RepertoireTrainer.vue';

const tab = ref<'builder' | 'trainer'>('builder');
</script>

<template>
  <div class="app">
    <header>
      <h1>♟ Repertório de Aberturas</h1>
      <nav>
        <button :class="{ active: tab === 'builder' }" @click="tab = 'builder'">
          Construir
        </button>
        <button :class="{ active: tab === 'trainer' }" @click="tab = 'trainer'">
          Treinar
        </button>
      </nav>
    </header>

    <main>
      <RepertoireBuilder v-if="tab === 'builder'" />
      <RepertoireTrainer v-else />
    </main>
  </div>
</template>

<style scoped>
.app {
  max-width: 1000px;
  margin: 0 auto;
  padding: 1.5rem;
  color: #eee;
}

header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

h1 {
  font-size: 1.4rem;
  margin: 0;
}

nav {
  display: flex;
  gap: 0.5rem;
}

nav button {
  padding: 0.5rem 1.2rem;
  border-radius: 6px;
  border: 1px solid #3a3a3a;
  background: #2c2c2c;
  color: #eee;
  cursor: pointer;
  font-size: 0.95rem;
}

nav button.active {
  background: #4c8bf5;
  border-color: #4c8bf5;
  color: white;
}
</style>
