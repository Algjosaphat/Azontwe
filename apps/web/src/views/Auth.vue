<script setup>
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api, connecter } from "../api.js";

const route = useRoute();
const router = useRouter();
const inscription = computed(() => route.path === "/inscription");
const form = ref({ nom: "", email: "", password: "" });
const voir = ref(false);
const erreur = ref("");
const envoi = ref(false);

const avantages = computed(() => inscription.value
  ? ["Un profil public dès l'enregistrement", "Un badge de certification par un responsable", "Contact direct par WhatsApp"]
  : ["Mets à jour tes compétences", "Suis l'état de certification de ton profil"]);

async function valider() {
  erreur.value = "";
  envoi.value = true;
  try {
    const r = await api(inscription.value ? "/api/auth/register" : "/api/auth/login", { method: "POST", body: form.value });
    connecter(r);
    router.push(r.role === "admin" ? "/admin" : "/mon-profil");
  } catch (e) {
    erreur.value = e.message;
  } finally {
    envoi.value = false;
  }
}
</script>

<template>
  <div class="mx-auto mt-2 grid max-w-4xl overflow-hidden rounded-[2rem] verre md:mt-6 md:grid-cols-5">
    <aside class="relative overflow-hidden bg-nuit px-6 py-8 text-white md:col-span-2 md:p-10">
      <div class="pointer-events-none absolute -bottom-20 -left-14 h-56 w-56 animate-derive rounded-full bg-ciel md:h-72 md:w-72"></div>
      <div class="pointer-events-none absolute -right-6 -top-6 h-20 w-20 animate-flotte rounded-full bg-feuille md:right-10 md:top-10 md:h-16 md:w-16"></div>
      <div class="relative">
        <p class="font-titre text-2xl font-extrabold leading-tight md:text-3xl">
          {{ inscription ? "Montre ce que tu sais faire." : "Content de te revoir." }}
        </p>
        <p class="mt-3 text-white/70">Béthanie met en avant les talents de ses jeunes.</p>
        <ul class="mt-6 hidden space-y-2 md:block">
          <li v-for="a in avantages" :key="a" class="verre-sombre animate-monte rounded-2xl px-4 py-3 text-sm font-semibold" :style="{ animationDelay: `${200 + avantages.indexOf(a) * 120}ms` }">{{ a }}</li>
        </ul>
      </div>
    </aside>

    <section class="p-6 sm:p-10 md:col-span-3">
      <div class="mb-7 grid grid-cols-2 rounded-full bg-nuit/5 p-1 text-sm font-semibold" role="tablist">
        <RouterLink to="/connexion" role="tab" :aria-selected="!inscription" class="rounded-full py-2 text-center transition"
          :class="!inscription ? 'bg-white shadow' : 'text-nuit/60'">Connexion</RouterLink>
        <RouterLink to="/inscription" role="tab" :aria-selected="inscription" class="rounded-full py-2 text-center transition"
          :class="inscription ? 'bg-white shadow' : 'text-nuit/60'">Inscription</RouterLink>
      </div>

      <h1 class="animate-monte font-titre text-2xl font-extrabold sm:text-3xl">{{ inscription ? "Créer mon profil" : "Se connecter" }}</h1>

      <form class="mt-6 space-y-4" @submit.prevent="valider">
        <div v-if="inscription" class="animate-monte">
          <label class="etiquette" for="nom">Nom complet</label>
          <input id="nom" v-model="form.nom" class="champ" autocomplete="name" required />
        </div>
        <div class="animate-monte" style="animation-delay:100ms">
          <label class="etiquette" for="email">Email</label>
          <input id="email" v-model="form.email" type="email" class="champ" autocomplete="email" inputmode="email" required />
        </div>
        <div class="animate-monte" style="animation-delay:200ms">
          <label class="etiquette" for="pw">Mot de passe</label>
          <div class="relative">
            <input id="pw" v-model="form.password" :type="voir ? 'text' : 'password'" minlength="6" class="champ !pr-24"
              :autocomplete="inscription ? 'new-password' : 'current-password'" required />
            <button type="button" class="absolute right-2 top-1/2 -translate-y-1/2 rounded-full px-3 py-1 text-sm font-semibold text-ciel-fonce hover:bg-white" @click="voir = !voir">
              {{ voir ? "Masquer" : "Afficher" }}
            </button>
          </div>
          <p v-if="inscription" class="mt-1 text-xs text-nuit/55">6 caractères minimum.</p>
        </div>
        <p v-if="erreur" class="rounded-xl bg-red-50 px-4 py-2 text-sm text-red-700" role="alert">{{ erreur }}</p>
        <button class="bouton w-full !py-3" :disabled="envoi">
          {{ envoi ? "Patiente un instant..." : inscription ? "Créer mon compte" : "Me connecter" }}
        </button>
      </form>
    </section>
  </div>
</template>
