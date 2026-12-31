import { BookOpenIcon, CalendarClock, ListIcon, SettingsIcon, Users } from "@lucide/vue";
import { useI18n } from "vue-i18n";
import type { RouteMap } from "vue-router";
import type { EntityPageTab } from "@/components/scopes/layout/ScopePageLayout.vue";
import type { ScopeType } from "@/types/scope";

const scopeParams = {
  organization: "orgId",
  thread: "thrId",
  event: "evtId",
} satisfies Record<ScopeType, string>;

const sections = {
  overview: { icon: BookOpenIcon, label: "navigation.buttons.overview" },
  threads: { icon: ListIcon, label: "navigation.buttons.threads" },
  events: { icon: CalendarClock, label: "navigation.buttons.events" },
  people: { icon: Users, label: "navigation.buttons.people" },
  settings: { icon: SettingsIcon, label: "scopes.common.form-sections.settings" },
};

type Section = keyof typeof sections;
type ExtraTab<S extends "threads" | "events"> = { section: S; count?: number };
type ScopeRouteName = Extract<keyof RouteMap, `${ScopeType}-${Section}`>;

type ScopeTabsOptions = {
  id: number;
  canEdit: boolean;
  peopleCount?: number;
} & (
  | { scope: "organization"; extraTabs?: readonly ExtraTab<"threads" | "events">[] }
  | { scope: "thread"; extraTabs?: readonly ExtraTab<"events">[] }
  | { scope: "event"; extraTabs?: never }
);

export function useScopeTabsBuilder() {
  const { t } = useI18n();

  return ({ scope, id, canEdit, peopleCount, extraTabs = [] }: ScopeTabsOptions): EntityPageTab[] => {
    const tab = (section: Section, count?: number): EntityPageTab => ({
      label: t(sections[section].label),
      icon: sections[section].icon,
      count,
      to: {
        name: `${scope}-${section}` as ScopeRouteName,
        params: { [scopeParams[scope]]: id },
      } as EntityPageTab["to"],
    });

    const tabs = [
      tab("overview"),
      ...extraTabs.map(({ section, count }) => tab(section, count)),
      tab("people", peopleCount),
    ];
    if (canEdit) tabs.push(tab("settings"));
    return tabs;
  };
}
