<script setup>
import { ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { session, deconnecter } from "./api.js";

const route = useRoute();
const router = useRouter();
const ouvert = ref(false);
watch(() => route.fullPath, () => (ouvert.value = false));
function sortir() { deconnecter(); ouvert.value = false; router.push("/"); }
</script>

<template>
  <div class="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
    <div class="absolute -left-24 top-1/3 h-80 w-80 animate-derive rounded-full bg-ciel/50 blur-3xl"></div>
    <div class="absolute -right-16 bottom-10 h-72 w-72 animate-flotte rounded-full bg-feuille/25 blur-3xl"></div>
  </div>
  <header class="sticky top-2 z-20 px-3 pb-2 pt-2 sm:top-3 sm:pt-3">
    <div class="verre mx-auto flex max-w-6xl animate-descend items-center justify-between gap-2 rounded-full py-1.5 pl-2.5 pr-1.5 sm:py-2 sm:pl-3 sm:pr-2">
      <RouterLink to="/" class="flex min-w-0 items-center gap-2.5">
        <img src="/logo.jpeg" alt="Logo de la paroisse" class="h-9 w-9 shrink-0 rounded-full bg-white object-contain p-0.5 sm:h-10 sm:w-10" />
        <span class="truncate font-titre text-lg font-extrabold sm:text-xl">Béthanie</span>
      </RouterLink>

      <nav class="hidden items-center gap-1 text-sm font-semibold sm:flex">
        <RouterLink v-if="session.role === 'admin'" to="/admin" class="px-3 py-2 text-feuille-fonce hover:underline">Admin</RouterLink>
        <template v-if="session.token">
          <RouterLink to="/mon-profil" class="bouton-clair">Mon profil</RouterLink>
          <button class="px-3 py-2 text-nuit/60 hover:text-nuit" @click="sortir">Quitter</button>
        </template>
        <template v-else>
          <RouterLink to="/connexion" class="px-3 py-2 text-nuit/70 hover:text-nuit">Connexion</RouterLink>
          <RouterLink to="/inscription" class="bouton !px-5 !py-2">Créer mon profil</RouterLink>
        </template>
      </nav>

      <button class="flex h-10 w-10 items-center justify-center rounded-full bg-white/60 sm:hidden" type="button"
        :aria-expanded="ouvert" aria-label="Menu" @click="ouvert = !ouvert">
        <svg v-if="!ouvert" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>

    <Transition name="menu">
    <nav v-if="ouvert" class="verre absolute inset-x-3 top-full mt-1 flex flex-col gap-1 rounded-3xl p-3 text-base font-semibold sm:hidden">
      <template v-if="session.token">
        <RouterLink to="/mon-profil" class="rounded-2xl px-4 py-3 hover:bg-white/70">Mon profil</RouterLink>
        <RouterLink v-if="session.role === 'admin'" to="/admin" class="rounded-2xl px-4 py-3 text-feuille-fonce hover:bg-white/70">Administration</RouterLink>
        <button class="rounded-2xl px-4 py-3 text-left text-nuit/70 hover:bg-white/70" @click="sortir">Quitter</button>
      </template>
      <template v-else>
        <RouterLink to="/connexion" class="rounded-2xl px-4 py-3 hover:bg-white/70">Connexion</RouterLink>
        <RouterLink to="/inscription" class="bouton">Créer mon profil</RouterLink>
      </template>
    </nav>
    </Transition>
  </header>

  <main class="mx-auto max-w-6xl px-4 pb-16 pt-2">
    <RouterView v-slot="{ Component, route: r }">
      <Transition name="page" mode="out-in">
        <component :is="Component" :key="r.path" />
      </Transition>
    </RouterView>
  </main>
  <footer class="bg-nuit px-4 py-8 text-center text-sm text-white/70">
    Plateforme de la jeunesse du temple de Béthanie
  </footer>
</template>
