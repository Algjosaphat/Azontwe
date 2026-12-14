<script setup>
import { ref, computed, watch, onMounted } from "vue";
import ProfileCard from "../components/ProfileCard.vue";
import Avatar from "../components/Avatar.vue";
import { api, initiales, session } from "../api.js";

const q = ref("");
const tous = ref([]);
const profils = ref([]);
const chargement = ref(true);
const erreur = ref("");
let minuterie;

const positions = [
  "left-0 top-0 -rotate-6 sm:left-6",
  "left-12 top-[5.5rem] rotate-3 sm:left-32 sm:top-24",
  "left-2 top-44 -rotate-2 sm:left-10 sm:top-48"
];
const mots = "Les talents du temple, à portée de message.".split(" ");
const etapes = [
  ["1", "Crée ton profil", "Métier, compétences, parcours et contact WhatsApp."],
  ["2", "Il est visible aussitôt", "Un responsable peut ensuite le certifier : un badge confirme le profil."],
  ["3", "On te contacte", "Les membres te trouvent et t'écrivent directement."]
];
const populaires = computed(() => {
  const n = {};
  tous.value.flatMap((p) => p.competences).forEach((c) => (n[c] = (n[c] || 0) + 1));
  return Object.keys(n).sort((a, b) => n[b] - n[a]).slice(0, 8);
});
const vitrine = computed(() => tous.value.slice(0, 3));

async function charger() {
  chargement.value = true;
  erreur.value = "";
  try {
    profils.value = await api(`/api/profils?q=${encodeURIComponent(q.value)}`);
    if (!q.value) tous.value = profils.value;
  } catch {
    erreur.value = "Impossible de joindre l'API. Vérifie qu'elle tourne avec npm run dev.";
  } finally {
    chargement.value = false;
  }
}
watch(q, () => { clearTimeout(minuterie); minuterie = setTimeout(charger, 250); });
onMounted(charger);
</script>

<template>
  <div>
    <section class="relative overflow-hidden rounded-[1.75rem] bg-nuit text-white sm:rounded-[2rem]">
      <div class="pointer-events-none absolute -right-24 -top-24 h-64 w-64 animate-derive rounded-full bg-ciel sm:-right-28 sm:-top-28 sm:h-[30rem] sm:w-[30rem]"></div>
      <div class="pointer-events-none absolute bottom-[-2rem] left-[42%] h-20 w-20 animate-flotte rounded-full bg-feuille sm:h-28 sm:w-28"></div>
      <div class="pointer-events-none absolute -left-16 top-10 h-52 w-52 animate-derive rounded-full bg-ciel-fonce/50 blur-2xl" style="animation-delay:-6s"></div>
      <div class="relative grid items-center gap-8 px-5 py-10 sm:px-10 sm:py-16 lg:grid-cols-5 lg:gap-10 lg:px-12 lg:py-20">
        <div class="lg:col-span-3">
          <h1 class="font-titre text-[2.15rem] font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl" :aria-label="mots.join(' ')">
            <span v-for="(m, i) in mots" :key="i" class="mr-[0.25em] inline-block animate-monte" aria-hidden="true"
              :style="{ animationDelay: `${150 + i * 90}ms` }">{{ m }}</span>
          </h1>
          <p class="mt-4 max-w-md animate-monte text-base text-white/75 sm:mt-5 sm:text-lg" style="animation-delay:900ms">
            Un coiffeur, une comptable, un développeur ? Cherchez d'abord parmi les jeunes de la paroisse.
          </p>
          <label class="mt-6 block max-w-md animate-monte sm:mt-8" style="animation-delay:1050ms">
            <span class="sr-only">Rechercher un profil</span>
            <input v-model="q" type="search" placeholder="Un métier, une compétence, un quartier"
              class="verre-sombre w-full rounded-full px-5 py-3.5 text-white transition duration-300 placeholder:text-white/65 focus:bg-white/25 focus:shadow-[0_0_0_5px_rgba(169,211,232,0.35)] sm:px-6 sm:py-4" />
          </label>
        </div>
        <div v-if="vitrine.length" class="relative mx-auto h-72 w-full max-w-sm lg:col-span-2 lg:mx-0 lg:h-80 lg:max-w-none" aria-hidden="true">
          <div v-for="(p, i) in vitrine" :key="p.id" class="absolute w-52 sm:w-60" :class="positions[i]">
            <div class="verre animate-balance rounded-2xl p-3.5 text-nuit sm:p-4"
              :style="{ animationDuration: `${3.6 + i * 0.6}s`, animationDelay: `${-i * 1.1}s` }">
              <div class="flex items-center gap-3">
                <Avatar :nom="p.nom" :photo="p.photo" class="h-10 w-10 shrink-0 bg-white/80 text-ciel-fonce" />
                <div class="min-w-0">
                  <p class="truncate font-titre font-bold leading-tight">{{ p.nom }}</p>
                  <p class="truncate text-sm font-semibold text-feuille-fonce">{{ p.metier }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div v-if="populaires.length" class="mt-8 flex flex-wrap items-center gap-2">
      <span class="mr-1 text-sm text-nuit/60">Souvent recherché</span>
      <button v-for="(c, i) in populaires" :key="c" type="button"
        class="animate-pop rounded-full px-3.5 py-1 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 active:scale-95"
        :class="q === c ? 'bg-feuille text-white shadow-md' : 'verre hover:bg-white/80'"
        :style="{ animationDelay: `${i * 60}ms` }"
        @click="q = q === c ? '' : c">{{ c }}</button>
    </div>

    <div class="mt-6">
      <p v-if="erreur" class="verre rounded-xl p-4 text-red-700">{{ erreur }}</p>
      <div v-else-if="chargement && !profils.length" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        <div v-for="n in 6" :key="n" class="verre squelette h-36 animate-eclat rounded-3xl"></div>
      </div>
      <p v-else-if="!profils.length" class="text-nuit/70">Aucun profil ne correspond. Essaie un autre mot.</p>
      <template v-else>
        <p class="mb-1 text-sm text-nuit/55">{{ profils.length }} {{ profils.length > 1 ? "profils" : "profil" }}</p>
        <TransitionGroup name="liste" tag="div" appear class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <ProfileCard v-for="(p, i) in profils" :key="p.id" :profil="p" :style="{ '--d': `${i * 70}ms` }" />
        </TransitionGroup>
      </template>
    </div>

    <section class="mt-16">
      <h2 v-reveal class="font-titre text-3xl font-extrabold">Comment ça marche</h2>
      <div class="mt-6 grid gap-4 sm:grid-cols-3">
        <div v-for="([n, titre, texte], i) in etapes" :key="n" v-reveal="i * 140" class="verre rounded-3xl p-6">
          <span class="flex h-9 w-9 items-center justify-center rounded-full bg-feuille font-titre font-bold text-white">{{ n }}</span>
          <p class="mt-4 font-titre text-lg font-bold">{{ titre }}</p>
          <p class="mt-1 text-sm text-nuit/65">{{ texte }}</p>
        </div>
      </div>
      <div v-if="!session.token" v-reveal="300" class="mt-6 text-center">
        <RouterLink to="/inscription" class="bouton">Rejoindre la plateforme</RouterLink>
      </div>
    </section>
  </div>
</template>
