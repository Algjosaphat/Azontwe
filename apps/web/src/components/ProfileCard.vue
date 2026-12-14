<script setup>
import { initiales } from "../api.js";
import Certif from "./Certif.vue";
import Avatar from "./Avatar.vue";
defineProps({ profil: { type: Object, required: true } });
function suivre(e) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
}
</script>

<template>
  <RouterLink :to="`/profil/${profil.id}`" @pointermove="suivre"
    class="verre group relative mt-3 block rounded-3xl p-5 pt-9 transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-nuit/15">
    <span class="projecteur pointer-events-none absolute inset-0 rounded-3xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"></span>
    <span class="absolute -left-2 top-4 max-w-[85%] truncate rounded-r-md bg-feuille px-3 py-1 text-sm font-semibold text-white shadow transition-all duration-300 group-hover:-left-3 group-hover:pr-5">{{ profil.metier }}</span>
    <span class="absolute -left-2 top-[2.4rem] border-r-8 border-t-8 border-r-transparent border-t-feuille-fonce transition-all duration-300 group-hover:-left-3"></span>
    <div class="relative flex items-center gap-3">
      <Avatar :nom="profil.nom" :photo="profil.photo" class="h-14 w-14 shrink-0 bg-ciel text-lg text-nuit ring-2 ring-white transition duration-300 group-hover:rotate-6 group-hover:scale-110" />
      <div class="min-w-0">
        <p class="flex items-center gap-1.5 font-titre text-lg font-bold leading-tight">{{ profil.nom }} <Certif v-if="profil.certifie" class="h-5 w-5" /></p>
        <p class="text-sm text-nuit/55">{{ profil.quartier }}</p>
      </div>
      <span class="ml-auto text-xl text-feuille opacity-0 transition duration-300 group-hover:translate-x-1 group-hover:opacity-100" aria-hidden="true">&rarr;</span>
    </div>
    <div class="relative mt-4 flex flex-wrap gap-1.5">
      <span v-for="c in profil.competences.slice(0, 3)" :key="c" class="pastille !py-0.5 !text-xs">{{ c }}</span>
    </div>
  </RouterLink>
</template>
