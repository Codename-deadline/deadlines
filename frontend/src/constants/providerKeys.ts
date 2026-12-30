import type { ComputedRef, InjectionKey } from "vue";
import type { EventModel, OrganizationModel, ThreadWithRoleModel } from "@/api/adapters";
import type { ScopeType } from "@/types/scope";

export const PAGE_SIZE_KEY = Symbol() as InjectionKey<ComputedRef<number>>;
export const TOTAL_PAGES_KEY = Symbol() as InjectionKey<number>;

export const SCOPE_TYPE_KEY = Symbol() as InjectionKey<ScopeType>;

export const ORGANIZATION_KEY = Symbol("organization") as InjectionKey<ComputedRef<OrganizationModel | undefined>>;
export const THREAD_KEY = Symbol("thread") as InjectionKey<ComputedRef<ThreadWithRoleModel | undefined>>;
export const EVENT_KEY = Symbol("event") as InjectionKey<ComputedRef<EventModel | undefined>>;
