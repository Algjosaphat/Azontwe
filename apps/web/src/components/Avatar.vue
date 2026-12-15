<script setup>
import { apiUrl, initiales } from "../api.js";
defineProps({ nom: { type: String, required: true }, photo: { type: String, default: "" } });
</script>

<template>
  <img v-if="photo" :src="apiUrl(photo)" :alt="`Photo de ${nom}`" class="rounded-full object-cover" loading="lazy" />
  <div v-else class="flex items-center justify-center rounded-full font-titre font-bold" aria-hidden="true">{{ initiales(nom) }}</div>
</template>
