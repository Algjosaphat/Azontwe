<script setup>
import { ref, computed, onMounted } from "vue";
import { api } from "../api.js";
import Certif from "../components/Certif.vue";

const liste = ref([]);
const filtre = ref("publie");
const choix = ref([]);
const erreur = ref("");
const onglets = [["publie", "À certifier"], ["a_revoir", "À revoir"], ["certifie", "Certifiés"], ["masque", "Masqués"]];

const affiches = computed(() => liste.value.filter((p) => p.statut === filtre.value));
const aCertifier = computed(() => ["publie", "a_revoir"].includes(filtre.value));
const complets = computed(() => affiches.value.filter((p) => p.complet));
const compte = (s) => liste.value.filter((p) => p.statut === s).length;
const toutCoche = computed(() => affiches.value.length > 0 && affiches.value.every((p) => choix.value.includes(p.id)));

onMounted(async () => {
  try {
    liste.value = await api("/api/admin/profils");
    if (!compte("publie") && compte("a_revoir")) filtre.value = "a_revoir";
  } catch (e) { erreur.value = e.message; }
});

function basculerTout() { choix.value = toutCoche.value ? [] : affiches.value.map((p) => p.id); }

async function changer(p, statut) {
  try {
    await api(`/api/admin/profils/${p.id}`, { method: "PATCH", body: { statut } });
    p.statut = statut;
    choix.value = choix.value.filter((i) => i !== p.id);
  } catch (e) { erreur.value = e.message; }
}

async function certifierPlusieurs(ids) {
  if (!ids.length) return;
  try {
    await api("/api/admin/certifier", { method: "POST", body: { ids } });
    liste.value.forEach((p) => { if (ids.includes(p.id) && ["publie", "a_revoir"].includes(p.statut)) p.statut = "certifie"; });
    choix.value = [];
  } catch (e) { erreur.value = e.message; }
}
</script>

<template>
  <div class="mx-auto mt-4 max-w-3xl">
    <h1 class="font-titre text-4xl font-extrabold">Administration</h1>
    <p class="mt-2 text-nuit/70">Les profils sont publics dès leur enregistrement. Ici, tu certifies les comptes après lecture.</p>

    <div class="mt-6 flex flex-wrap gap-2" role="tablist">
      <button v-for="[cle, nom] in onglets" :key="cle" role="tab" :aria-selected="filtre === cle"
        class="rounded-full px-4 py-1.5 text-sm font-semibold transition"
        :class="filtre === cle ? 'bg-nuit text-white' : 'verre hover:bg-white/80'"
        @click="filtre = cle; choix = []">{{ nom }} ({{ compte(cle) }})</button>
    </div>

    <div v-if="aCertifier && affiches.length" class="verre mt-5 flex flex-wrap items-center gap-3 rounded-2xl p-3 text-sm">
      <label class="flex items-center gap-2 font-semibold">
        <input type="checkbox" :checked="toutCoche" @change="basculerTout" /> Tout sélectionner
      </label>
      <button class="bouton-clair" :disabled="!choix.length" @click="certifierPlusieurs(choix)">Certifier la sélection ({{ choix.length }})</button>
      <button class="bouton !px-4 !py-2 text-sm" :disabled="!complets.length"
        @click="certifierPlusieurs(complets.map((p) => p.id))">Certifier les profils complets ({{ complets.length }})</button>
    </div>

    <p v-if="erreur" class="mt-4 text-red-700">{{ erreur }}</p>
    <p v-if="!affiches.length" class="mt-8 text-nuit/60">Aucun profil dans cette catégorie.</p>
    <TransitionGroup name="liste" tag="ul" appear class="mt-5 space-y-3">
      <li v-for="(p, i) in affiches" :key="p.id" class="verre rounded-2xl p-5" :style="{ '--d': `${i * 50}ms` }">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="flex min-w-0 gap-3">
            <input v-if="aCertifier" v-model="choix" type="checkbox" :value="p.id" class="mt-1.5" :aria-label="`Sélectionner ${p.nom}`" />
            <div class="min-w-0">
              <p class="flex flex-wrap items-center gap-1.5 font-titre text-lg font-bold leading-tight">
                {{ p.nom }}
                <Certif v-if="p.statut === 'certifie'" class="h-5 w-5" />
                <span class="rounded-full px-2 py-0.5 text-xs font-semibold"
                  :class="p.complet ? 'bg-feuille-clair text-feuille-fonce' : 'bg-amber-100 text-amber-900'">{{ p.complet ? "Complet" : "Incomplet" }}</span>
              </p>
              <p class="text-sm font-semibold text-feuille-fonce">{{ p.metier }}<span class="font-normal text-nuit/50">{{ p.quartier ? ", " + p.quartier : "" }}</span></p>
              <p v-if="p.email" class="text-sm text-nuit/50">{{ p.email }}</p>
            </div>
          </div>
          <div class="flex w-full flex-wrap gap-2 sm:w-auto">
            <button v-if="aCertifier" class="bouton !px-4 !py-1.5 text-sm" @click="changer(p, 'certifie')">Certifier</button>
            <button v-if="p.statut === 'certifie'" class="bouton-clair !py-1.5" @click="changer(p, 'publie')">Retirer le badge</button>
            <button v-if="p.statut === 'masque'" class="bouton !px-4 !py-1.5 text-sm" @click="changer(p, 'publie')">Rétablir</button>
            <button v-else class="bouton-clair !py-1.5" @click="changer(p, 'masque')">Masquer</button>
          </div>
        </div>
        <p v-if="p.bio" class="mt-3 text-sm text-nuit/75">{{ p.bio }}</p>
        <p v-if="p.competences.length" class="mt-2 text-sm text-nuit/60">Compétences : {{ p.competences.join(", ") }}</p>
        <ul v-if="p.experiences?.length" class="mt-2 space-y-0.5 text-sm text-nuit/60">
          <li v-for="e in p.experiences" :key="e.poste + e.periode">{{ e.poste }}{{ e.lieu ? ", " + e.lieu : "" }}{{ e.periode ? " (" + e.periode + ")" : "" }}</li>
        </ul>
        <p v-if="p.whatsapp" class="mt-2 text-sm text-nuit/60">WhatsApp : {{ p.whatsapp }}</p>
        <RouterLink v-if="p.statut !== 'masque'" :to="`/profil/${p.id}`" class="mt-3 inline-block text-sm font-semibold text-ciel-fonce underline">Lire la page publique</RouterLink>
      </li>
    </TransitionGroup>
  </div>
</template>
