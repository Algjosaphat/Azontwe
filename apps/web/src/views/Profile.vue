<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { api, initiales } from "../api.js";
import Certif from "../components/Certif.vue";
import Avatar from "../components/Avatar.vue";

const route = useRoute();
const p = ref(null);
const erreur = ref("");

const lienPartage = computed(() => p.value
  ? `https://wa.me/?text=${encodeURIComponent(`Un profil à découvrir : ${p.value.nom}, ${p.value.metier} ${window.location.href}`)}`
  : "");

onMounted(async () => {
  try { p.value = await api(`/api/profils/${route.params.id}`); }
  catch { erreur.value = "Ce profil est introuvable ou n'est pas encore publié."; }
});
</script>

<template>
  <div>
    <RouterLink to="/" class="mb-4 inline-block animate-monte text-sm font-semibold text-ciel-fonce hover:underline">&larr; Retour aux profils</RouterLink>
    <p v-if="erreur" class="verre rounded-2xl p-5">{{ erreur }}</p>
    <p v-else-if="!p" class="verre squelette h-48 animate-eclat rounded-[2rem]" aria-busy="true"></p>
    <article v-else>
      <section class="relative overflow-hidden rounded-[2rem] bg-nuit px-6 py-10 text-white sm:px-12">
        <div class="pointer-events-none absolute -right-20 -top-24 h-72 w-72 animate-derive rounded-full bg-ciel"></div>
        <div class="pointer-events-none absolute bottom-4 right-1/3 h-14 w-14 animate-flotte rounded-full bg-feuille"></div>
        <div class="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar :nom="p.nom" :photo="p.photo" class="h-24 w-24 shrink-0 animate-pop bg-ciel text-3xl text-nuit ring-4 ring-white/20" />
          <div>
            <h1 class="animate-monte break-words font-titre text-3xl font-extrabold leading-tight sm:text-4xl" style="animation-delay:120ms">{{ p.nom }}</h1>
            <div class="mt-2 flex flex-wrap items-center gap-2">
              <p class="inline-block animate-monte rounded-md bg-feuille px-3 py-1 font-semibold" style="animation-delay:240ms">{{ p.metier }}</p>
              <span v-if="p.certifie" class="verre-sombre inline-flex animate-pop items-center gap-1.5 rounded-full py-1 pl-2 pr-3 text-sm font-semibold" style="animation-delay:520ms">
                <Certif class="h-5 w-5 text-ciel" /> Profil certifié
              </span>
            </div>
            <p v-if="p.quartier" class="mt-2 animate-monte text-white/70" style="animation-delay:340ms">{{ p.quartier }}, Cotonou</p>
          </div>
        </div>
      </section>

      <div class="mt-8 grid gap-8 md:grid-cols-3">
        <div class="md:col-span-2">
          <p v-if="p.bio" v-reveal class="max-w-prose text-lg leading-relaxed">{{ p.bio }}</p>
          <h2 v-reveal class="mb-3 mt-8 font-titre text-2xl font-bold">Compétences</h2>
          <div class="flex flex-wrap gap-2">
            <span v-for="(c, i) in p.competences" :key="c" class="pastille animate-pop" :style="{ animationDelay: `${300 + i * 70}ms` }">{{ c }}</span>
          </div>
          <template v-if="p.realisations?.length">
            <h2 v-reveal class="mb-3 mt-8 font-titre text-2xl font-bold">Réalisations</h2>
            <div class="grid gap-4 sm:grid-cols-2">
              <article v-for="(r, i) in p.realisations" :key="i" v-reveal="i * 100" class="verre overflow-hidden rounded-3xl">
                <img v-if="r.image" :src="r.image" :alt="r.titre" loading="lazy" class="aspect-video w-full object-cover" />
                <div class="p-4">
                  <h3 class="font-titre text-lg font-bold leading-tight">{{ r.titre }}</h3>
                  <p v-if="r.description" class="mt-1 text-sm text-nuit/70">{{ r.description }}</p>
                  <a v-if="r.lien" :href="r.lien" target="_blank" rel="noopener noreferrer" class="mt-3 inline-block text-sm font-semibold text-ciel-fonce underline">Voir la réalisation</a>
                </div>
              </article>
            </div>
          </template>
          <h2 v-reveal class="mb-4 mt-8 font-titre text-2xl font-bold">Parcours</h2>
          <ul class="relative ml-2 space-y-5 pl-6">
            <span class="absolute inset-y-0 left-0 w-0.5 origin-top animate-trace bg-ciel" style="animation-delay:300ms"></span>
            <li v-for="(e, i) in p.experiences" :key="e.poste + e.periode" v-reveal="i * 120" class="relative">
              <span class="absolute -left-[1.95rem] top-1.5 h-3 w-3 rounded-full bg-feuille ring-4 ring-white/80"></span>
              <p class="font-semibold">{{ e.poste }}</p>
              <p class="text-sm text-nuit/60">{{ [e.lieu, e.periode].filter(Boolean).join(", ") }}</p>
            </li>
          </ul>
        </div>
        <aside v-reveal="200" class="verre self-start rounded-3xl p-6 md:sticky md:top-24">
          <p class="font-titre text-xl font-bold">Besoin de {{ p.nom.split(" ")[0] }} ?</p>
          <p class="mt-1 text-sm text-nuit/60">Écris directement, sans intermédiaire.</p>
          <a v-if="p.whatsapp" :href="`https://wa.me/${p.whatsapp}`" target="_blank" rel="noopener" class="bouton mt-4 block animate-onde">Écrire sur WhatsApp</a>
          <p v-else class="mt-4 text-sm text-nuit/60">Aucun contact renseigné.</p>
          <a :href="lienPartage" target="_blank" rel="noopener" class="bouton-clair mt-3 block text-center">Partager ce profil</a>
        </aside>
      </div>
    </article>
  </div>
</template>
