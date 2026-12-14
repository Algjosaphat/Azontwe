<script setup>
import { ref, onMounted } from "vue";
import { api, session, redimensionner } from "../api.js";
import { groupes, tous } from "../metiers.js";
import Avatar from "../components/Avatar.vue";

const f = ref(null);
const selection = ref("");
const autre = ref("");
const nouvelle = ref("");
const message = ref("");
const erreur = ref("");
const envoi = ref(false);

const statuts = {
  brouillon: ["bg-ciel-clair text-ciel-fonce", "Brouillon. Renseigne ton métier et enregistre : ton profil sera visible tout de suite."],
  publie: ["bg-ciel-clair text-ciel-fonce", "Ton profil est visible par tout le monde. Il n'est pas encore certifié."],
  certifie: ["bg-feuille-clair text-feuille-fonce", "Profil certifié. Ton badge est affiché. Si tu modifies ton profil, un responsable devra le relire pour renouveler la certification."],
  a_revoir: ["bg-amber-100 text-amber-900", "Tes modifications sont déjà visibles. Le badge de certification est retiré le temps qu'un responsable relise ton profil."],
  masque: ["bg-red-100 text-red-800", "Ton profil a été masqué par un responsable. Contacte-le pour en savoir plus."]
};

onMounted(async () => {
  const p = await api("/api/moi");
  p.competences ||= [];
  p.experiences ||= [];
  p.realisations ||= [];
  p.photo ||= "";
  if (tous.includes(p.metier)) selection.value = p.metier;
  else if (p.metier) { selection.value = "__autre"; autre.value = p.metier; }
  f.value = p;
});

function ajouterCompetences() {
  nouvelle.value.split(",").map((c) => c.trim()).filter(Boolean).forEach((c) => {
    if (!f.value.competences.includes(c) && f.value.competences.length < 15) f.value.competences.push(c);
  });
  nouvelle.value = "";
}
const ajouterExp = () => f.value.experiences.push({ poste: "", lieu: "", periode: "" });
const ajouterReal = () => f.value.realisations.length < 6 && f.value.realisations.push({ titre: "", description: "", lien: "", image: "" });

async function choisirPhoto(e) {
  const fichier = e.target.files[0];
  e.target.value = "";
  if (!fichier) return;
  try { f.value.photo = await redimensionner(fichier, 360, true, 0.85); }
  catch { erreur.value = "Cette image n'a pas pu être lue."; }
}
async function choisirImage(r, e) {
  const fichier = e.target.files[0];
  e.target.value = "";
  if (!fichier) return;
  try { r.image = await redimensionner(fichier, 800, false, 0.75); }
  catch { erreur.value = "Cette image n'a pas pu être lue."; }
}

async function enregistrer() {
  message.value = "";
  erreur.value = "";
  envoi.value = true;
  try {
    const metier = selection.value === "__autre" ? autre.value : selection.value;
    f.value = await api("/api/moi", { method: "PUT", body: { ...f.value, metier } });
    f.value.photo ||= "";
    f.value.realisations ||= [];
    session.nom = f.value.nom;
    localStorage.setItem("nom", f.value.nom);
    message.value = "Modifications enregistrées.";
  } catch (e) {
    erreur.value = e.message;
  } finally {
    envoi.value = false;
  }
}
</script>

<template>
  <div v-if="f" class="mx-auto mt-4 max-w-2xl">
    <h1 class="font-titre text-3xl font-extrabold sm:text-4xl">Mon profil</h1>
    <p class="mt-4 rounded-xl px-4 py-3 text-sm font-semibold" :class="(statuts[f.statut] || statuts.publie)[0]">{{ (statuts[f.statut] || statuts.publie)[1] }}</p>
    <RouterLink v-if="['publie', 'certifie', 'a_revoir'].includes(f.statut)" :to="`/profil/${f.id}`" class="mt-2 inline-block text-sm font-semibold text-ciel-fonce underline">Voir ma page publique</RouterLink>

    <form class="verre mt-8 space-y-6 rounded-3xl p-5 sm:p-8" @submit.prevent="enregistrer">
      <div class="flex items-center gap-4">
        <Avatar :nom="f.nom" :photo="f.photo" class="h-20 w-20 shrink-0 bg-ciel text-2xl text-nuit ring-4 ring-white" />
        <div class="flex flex-wrap items-center gap-2">
          <label class="bouton-clair cursor-pointer focus-within:ring-2 focus-within:ring-ciel-fonce">
            {{ f.photo ? "Changer la photo" : "Ajouter une photo" }}
            <input type="file" accept="image/*" class="sr-only" @change="choisirPhoto" />
          </label>
          <button v-if="f.photo" type="button" class="px-2 text-sm text-nuit/60 hover:text-red-700" @click="f.photo = ''">Retirer</button>
        </div>
      </div>

      <div class="grid gap-5 sm:grid-cols-2">
        <div><label class="etiquette" for="n">Nom complet</label><input id="n" v-model="f.nom" class="champ" required /></div>
        <div>
          <label class="etiquette" for="m">Métier</label>
          <select id="m" v-model="selection" class="champ">
            <option value="">Choisis ton métier</option>
            <optgroup v-for="g in groupes" :key="g.nom" :label="g.nom">
              <option v-for="m in g.metiers" :key="m" :value="m">{{ m }}</option>
            </optgroup>
            <option value="__autre">Autre (je l'écris)</option>
          </select>
          <input v-if="selection === '__autre'" v-model="autre" class="champ mt-2" maxlength="80" placeholder="Écris ton métier" aria-label="Ton métier" />
        </div>
        <div><label class="etiquette" for="q">Quartier</label><input id="q" v-model="f.quartier" class="champ" /></div>
        <div><label class="etiquette" for="w">WhatsApp (avec l'indicatif)</label><input id="w" v-model="f.whatsapp" class="champ" inputmode="tel" placeholder="22997000000" /></div>
      </div>
      <div><label class="etiquette" for="b">Présentation</label><textarea id="b" v-model="f.bio" rows="3" maxlength="500" class="champ"></textarea></div>

      <fieldset>
        <legend class="etiquette">Compétences</legend>
        <div class="flex gap-2">
          <input v-model="nouvelle" class="champ" placeholder="Ex : Excel" aria-label="Nouvelle compétence" @keydown.enter.prevent="ajouterCompetences" />
          <button type="button" class="bouton-clair shrink-0" @click="ajouterCompetences">Ajouter</button>
        </div>
        <TransitionGroup name="liste" tag="div" class="mt-3 flex flex-wrap gap-2">
          <span v-for="(c, i) in f.competences" :key="c" class="pastille inline-flex items-center gap-1.5">
            {{ c }}
            <button type="button" class="text-nuit/50 hover:text-red-700" :aria-label="`Retirer ${c}`" @click="f.competences.splice(i, 1)">&times;</button>
          </span>
        </TransitionGroup>
      </fieldset>

      <fieldset>
        <legend class="etiquette">Parcours</legend>
        <div v-for="(e, i) in f.experiences" :key="i" class="mb-3 grid gap-2 rounded-xl bg-white/50 p-3 sm:grid-cols-3">
          <input v-model="e.poste" class="champ" placeholder="Poste" aria-label="Poste" />
          <input v-model="e.lieu" class="champ" placeholder="Lieu" aria-label="Lieu" />
          <div class="flex gap-2">
            <input v-model="e.periode" class="champ" placeholder="Période" aria-label="Période" />
            <button type="button" class="px-1 text-sm text-nuit/50 hover:text-red-700" @click="f.experiences.splice(i, 1)">Retirer</button>
          </div>
        </div>
        <button type="button" class="bouton-clair" @click="ajouterExp">Ajouter une expérience</button>
      </fieldset>

      <fieldset>
        <legend class="etiquette">Réalisations <span class="font-normal text-nuit/55">(facultatif, 6 maximum)</span></legend>
        <div v-for="(r, i) in f.realisations" :key="i" class="mb-3 space-y-2 rounded-xl bg-white/50 p-3">
          <input v-model="r.titre" class="champ" maxlength="80" placeholder="Titre de la réalisation" aria-label="Titre" />
          <textarea v-model="r.description" rows="2" maxlength="300" class="champ" placeholder="Décris-la en quelques mots" aria-label="Description"></textarea>
          <input v-model="r.lien" class="champ" inputmode="url" placeholder="Lien (https://...) si elle est en ligne" aria-label="Lien" />
          <div class="flex flex-wrap items-center gap-3">
            <img v-if="r.image" :src="r.image" alt="" class="h-20 w-28 rounded-xl object-cover" />
            <label class="bouton-clair cursor-pointer focus-within:ring-2 focus-within:ring-ciel-fonce">
              {{ r.image ? "Changer l'image" : "Ajouter une image" }}
              <input type="file" accept="image/*" class="sr-only" @change="choisirImage(r, $event)" />
            </label>
            <button v-if="r.image" type="button" class="px-1 text-sm text-nuit/60 hover:text-red-700" @click="r.image = ''">Retirer l'image</button>
            <button type="button" class="ml-auto px-1 text-sm text-nuit/60 hover:text-red-700" @click="f.realisations.splice(i, 1)">Supprimer</button>
          </div>
        </div>
        <button v-if="f.realisations.length < 6" type="button" class="bouton-clair" @click="ajouterReal">Ajouter une réalisation</button>
      </fieldset>

      <p v-if="message" class="font-semibold text-feuille-fonce" role="status">{{ message }}</p>
      <p v-if="erreur" class="text-red-700" role="alert">{{ erreur }}</p>
      <button class="bouton w-full sm:w-auto" :disabled="envoi">{{ envoi ? "Enregistrement..." : "Enregistrer" }}</button>
    </form>
  </div>
</template>
