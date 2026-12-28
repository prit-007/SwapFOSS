import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
  type Router,
} from "vue-router";
import SiteLayout from "@/components/layout/SiteLayout.vue";
import BrowseView from "@/views/BrowseView.vue";
import StackView from "@/views/StackView.vue";
import ToolDetailView from "@/views/ToolDetailView.vue";
import BatchView from "@/views/BatchView.vue";
import CreateView from "@/views/CreateView.vue";
import CardView from "@/views/CardView.vue";
import SlideView from "@/views/SlideView.vue";
import NotFoundView from "@/views/NotFoundView.vue";

export const routes: RouteRecordRaw[] = [
  {
    path: "/",
    component: SiteLayout,
    children: [
      { path: "", name: "home", component: BrowseView },
      { path: "stack", name: "stack", component: StackView },
      { path: "tool/:id", name: "tool", component: ToolDetailView },
      { path: "batch", name: "batch", component: BatchView },
      { path: "create", name: "create", component: CreateView },
    ],
  },
  { path: "/card", name: "card", component: CardView },
  { path: "/slide", name: "slide", component: SlideView },
  { path: "/:pathMatch(.*)*", name: "not-found", component: NotFoundView },
];

export function createAppRouter(): Router {
  return createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes,
    scrollBehavior(to, _from, savedPosition) {
      if (savedPosition) {
        return savedPosition;
      }
      if (to.hash) {
        return { el: to.hash, behavior: "smooth" };
      }
      return { top: 0 };
    },
  });
}

export default createAppRouter();
