export const groupes = [
  { nom: "Informatique et numérique", metiers: ["Développeur web", "Développeur mobile", "Designer graphique", "Community manager", "Technicien informatique", "Analyste de données"] },
  { nom: "Artisanat et bâtiment", metiers: ["Couturier(ère)", "Coiffeur(se)", "Électricien", "Plombier", "Menuisier", "Maçon", "Soudeur", "Mécanicien"] },
  { nom: "Santé et bien-être", metiers: ["Infirmier(ère)", "Sage-femme", "Pharmacien(ne)", "Esthéticien(ne)", "Psychologue"] },
  { nom: "Éducation et formation", metiers: ["Enseignant(e)", "Répétiteur(trice)", "Formateur(trice)"] },
  { nom: "Commerce et gestion", metiers: ["Comptable", "Commerçant(e)", "Assistant(e) administratif(ve)", "Gestionnaire", "Banquier(ère)"] },
  { nom: "Médias et création", metiers: ["Photographe", "Vidéaste", "Musicien(ne)", "Animateur(trice)"] },
  { nom: "Agriculture et alimentation", metiers: ["Agriculteur(trice)", "Cuisinier(ère)", "Pâtissier(ère)", "Traiteur"] },
  { nom: "Transport et services", metiers: ["Chauffeur", "Livreur", "Agent de sécurité"] },
  { nom: "Droit et social", metiers: ["Juriste", "Assistant(e) social(e)"] }
];
export const tous = groupes.flatMap((g) => g.metiers);
