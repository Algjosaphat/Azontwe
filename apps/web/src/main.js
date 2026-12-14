import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import App from "./App.vue";
import Home from "./views/Home.vue";
import Profile from "./views/Profile.vue";
import Auth from "./views/Auth.vue";
import MonProfil from "./views/MonProfil.vue";
import Admin from "./views/Admin.vue";
import { session } from "./api.js";
import "./style.css";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", component: Home },
    { path: "/profil/:id", component: Profile },
    { path: "/connexion", component: Auth },
    { path: "/inscription", component: Auth },
    { path: "/mon-profil", component: MonProfil, meta: { auth: true } },
    { path: "/admin", component: Admin, meta: { auth: true, admin: true } }
  ],
  scrollBehavior: () => ({ top: 0 })
});

router.beforeEach((to) => {
  if (to.meta.auth && !session.token) return "/connexion";
  if (to.meta.admin && session.role !== "admin") return "/";
});

const app = createApp(App);
const io = new IntersectionObserver((entrees) => entrees.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); }
}), { threshold: 0.12 });
app.directive("reveal", {
  mounted(el, b) { el.classList.add("reveal"); if (b.value) el.style.transitionDelay = `${b.value}ms`; io.observe(el); }
});
app.use(router).mount("#app");
